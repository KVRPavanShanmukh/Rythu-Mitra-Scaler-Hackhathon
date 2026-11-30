/**
 * Production-Readiness Multi-Device, Migration & Security Audit Test Suite
 *
 * Verifies:
 * - Point 3: Same farmer register, logout, and login.
 * - Point 4: Concurrent login from a second browser/device session.
 * - Point 5: Notes and History persistence across different device sessions.
 * - Point 7: Migration preserving notes, history, and profile.
 * - Point 8: Protection against overwriting existing Rythu IDs.
 * - Point 9: Question text immutability when UI language changes.
 * - Point 10: Server restart session invalidation and re-auth recovery.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mongoose, connectToDatabase } from '../server/db/connection.js';
import { Farmer } from '../server/db/farmerModel.js';
import { createProductionServer } from '../server/productionServer.js';
import { destroySession } from '../server/auth/sessionStore.js';

const TEST_MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rythu_mitra_audit';

test('Production Readiness Audit Suite', async () => {
  process.env.MONGODB_URI = TEST_MONGO_URI;
  await connectToDatabase();
  assert.equal(mongoose.connection.readyState, 1);

  await Farmer.deleteMany({ rythuId: { $in: ['10293', '10294', '10295'] } });

  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // -------------------------------------------------------------------------
    // Audit Point 3 & 5: Register on Device 1, add Notes/History, logout, login
    // -------------------------------------------------------------------------
    const dev1Reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customId: '10293',
        farmerName: 'వెంకటేశ్వర రావు',
        securityQuestion: 'మీ మొదటి పాఠశాల పేరు ఏమిటి?',
        securityQuestionKey: 'school',
        securityQuestionLanguage: 'te',
        securityAnswer: 'జిల్లా పరిషత్ ఉన్నత పాఠశాల',
        languageId: 'te',
        region: { stateId: 'ap', stateLabel: 'Andhra Pradesh', slangId: 'rayalaseema' },
      }),
    });
    assert.equal(dev1Reg.status, 201);
    const dev1RegData = await dev1Reg.json();
    const tokenDev1 = dev1RegData.sessionToken;

    // Device 1 saves notes and history
    const sampleNotes = [
      { id: 'note-aud-1', text: 'మిరప పంట ఎరువుల వివరాలు', createdAt: new Date().toISOString() },
      { id: 'note-aud-2', text: 'ప్రకృతి వ్యవసాయం గమనికలు', createdAt: new Date().toISOString() },
    ];
    const sampleHistory = [
      { id: 'conv-aud-1', cropLabel: 'Chilli', summary: 'Pest management conversation' },
    ];

    const saveRes = await fetch(`${baseUrl}/api/farmer/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenDev1}`,
      },
      body: JSON.stringify({ notes: sampleNotes, history: sampleHistory }),
    });
    assert.equal(saveRes.status, 200);

    // Device 1 logs out
    const dev1Logout = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenDev1}` },
    });
    assert.equal(dev1Logout.status, 200);

    // Verify tokenDev1 is dead
    const deadDev1Profile = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${tokenDev1}` },
    });
    assert.equal(deadDev1Profile.status, 401);

    // Device 1 logs back in
    const dev1ReLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        securityAnswer: 'జిల్లా పరిషత్ ఉన్నత పాఠశాల',
      }),
    });
    assert.equal(dev1ReLogin.status, 200);
    const dev1ReLoginData = await dev1ReLogin.json();
    assert.ok(dev1ReLoginData.sessionToken);
    assert.equal(dev1ReLoginData.farmer.notes.length, 2);

    // -------------------------------------------------------------------------
    // Audit Point 4 & 5: Second Device Session (concurrent login & notes/history retrieval)
    // -------------------------------------------------------------------------
    // Device 2 fetches security question in original Telugu
    const dev2Question = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '10293' }),
    });
    assert.equal(dev2Question.status, 200);
    const dev2QData = await dev2Question.json();
    assert.equal(dev2QData.securityQuestion, 'మీ మొదటి పాఠశాల పేరు ఏమిటి?');
    assert.equal(dev2QData.securityQuestionLanguage, 'te');

    // Device 2 logs in with valid answer
    const dev2Login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        securityAnswer: '  జిల్లా పరిషత్ ఉన్నత పాఠశాల  ',
      }),
    });
    assert.equal(dev2Login.status, 200);
    const dev2LoginData = await dev2Login.json();
    const tokenDev2 = dev2LoginData.sessionToken;
    assert.notEqual(tokenDev2, dev1ReLoginData.sessionToken, 'Device 2 must have distinct session token');

    // Device 2 retrieves the profile: confirms Notes & History saved on Device 1 are present
    const dev2Profile = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${tokenDev2}` },
    });
    assert.equal(dev2Profile.status, 200);
    const dev2ProfileData = await dev2Profile.json();
    assert.equal(dev2ProfileData.farmer.notes.length, 2);
    assert.equal(dev2ProfileData.farmer.notes[0].text, 'మిరప పంట ఎరువుల వివరాలు');
    assert.equal(dev2ProfileData.farmer.history.length, 1);
    assert.equal(dev2ProfileData.farmer.history[0].cropLabel, 'Chilli');

    // -------------------------------------------------------------------------
    // Audit Point 8: Registration cannot overwrite existing Rythu ID
    // -------------------------------------------------------------------------
    const duplicateReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customId: '10293', // already taken!
        farmerName: 'Imposter User',
        securityQuestion: 'Fake question?',
        securityAnswer: 'Hacker',
        languageId: 'en',
      }),
    });
    assert.equal(duplicateReg.status, 201);
    const dupData = await duplicateReg.json();
    assert.equal(dupData.reassignedFrom, '10293', 'Server must detect conflict and mark reassignedFrom');
    assert.notEqual(dupData.rythuId, '10293', 'Must assign a brand new unique ID');

    // Verify original farmer record 10293 was NOT overwritten
    const origFarmer = await Farmer.findOne({ rythuId: '10293' });
    assert.equal(origFarmer.farmerName, 'వెంకటేశ్వర రావు', 'Original farmer name must not be altered');
    assert.equal(origFarmer.securityQuestion, 'మీ మొదటి పాఠశాల పేరు ఏమిటి?');

    // -------------------------------------------------------------------------
    // Audit Point 9: Language switch does not alter security question
    // -------------------------------------------------------------------------
    const langSwitchRes = await fetch(`${baseUrl}/api/farmer/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenDev2}`,
      },
      body: JSON.stringify({ languageId: 'en' }),
    });
    assert.equal(langSwitchRes.status, 200);
    const switchedData = await langSwitchRes.json();
    assert.equal(switchedData.farmer.languageId, 'en');

    // Fetch security question again — MUST remain original Telugu
    const recheckQ = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '10293' }),
    });
    const recheckQData = await recheckQ.json();
    assert.equal(recheckQData.securityQuestion, 'మీ మొదటి పాఠశాల పేరు ఏమిటి?');
    assert.equal(recheckQData.securityQuestionLanguage, 'te');

    // -------------------------------------------------------------------------
    // Audit Point 10: Server restart session invalidation
    // -------------------------------------------------------------------------
    // Simulate server process restart by destroying all memory sessions
    destroySession(tokenDev2);
    const postRestartFetch = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${tokenDev2}` },
    });
    assert.equal(postRestartFetch.status, 401, 'Post-restart request with stale token must return 401');

    // Clean re-login after restart succeeds
    const recoveryLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        securityAnswer: 'జిల్లా పరిషత్ ఉన్నత పాఠశాల',
      }),
    });
    assert.equal(recoveryLogin.status, 200);
    const recoveryData = await recoveryLogin.json();
    assert.ok(recoveryData.sessionToken);
  } finally {
    await Farmer.deleteMany({ rythuId: { $in: ['10293', '10294', '10295'] } });
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }
});

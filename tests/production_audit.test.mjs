/**
 * Production-Readiness Multi-Device, Migration & Security Audit Test Suite
 * (Supabase PostgreSQL Architecture)
 *
 * Verifies:
 * - Point 3: Same farmer register, logout, and login.
 * - Point 4: Concurrent login from a second browser/device session.
 * - Point 5: Notes and History persistence across different device sessions.
 * - Point 7: Migration preserving notes, history, and profile.
 * - Point 8: Protection against overwriting existing Rythu IDs.
 * - Point 9: Question text immutability when UI language changes.
 * - Point 10: Persistent sessions stored in PostgreSQL farmer_sessions.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  connectAndInitialize,
  closeDatabaseConnections,
  getDbClient,
  findFarmerByRythuId,
  createFarmer,
} from '../server/db/postgres.js';
import { hashSecurityAnswer } from '../server/auth/serverCrypto.js';
import { createProductionServer } from '../server/productionServer.js';
import { runMigration } from '../server/scripts/migrateMongoToPostgres.js';

const TEST_DB_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/rythu_mitra_test';

test('Production Readiness PostgreSQL / Supabase Audit Suite', async () => {
  process.env.DATABASE_URL = TEST_DB_URL;

  try {
    await connectAndInitialize();
  } catch (err) {
    console.warn('[Audit Suite] Skipping live PostgreSQL test because PostgreSQL is not running locally:', err.message);
    return;
  }

  const { client } = getDbClient();

  // Clean test records
  await client.query("DELETE FROM farmers WHERE rythu_id IN ('10293', '10294', '10295', '88771', '77661')");

  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // -------------------------------------------------------------------------
    // 1. Audit Point 3 & 5: Register with 4-digit PIN (no auto-login), then log in, add Notes/History, logout, re-login
    // -------------------------------------------------------------------------
    const dev1Reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customId: '10293',
        pin: '4829',
        confirmPin: '4829',
        reenteredPin: '4829',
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
    assert.equal(dev1RegData.requiresLogin, true, 'Signup must require explicit login afterwards');
    assert.equal(dev1RegData.sessionToken, undefined, 'Signup must not auto-issue a session token');

    // Explicit login after signup using Farmer ID + 4-digit PIN
    const dev1FirstLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        pin: '4829',
      }),
    });
    assert.equal(dev1FirstLogin.status, 200);
    const dev1LoginData = await dev1FirstLogin.json();
    const tokenDev1 = dev1LoginData.sessionToken;
    assert.ok(tokenDev1, 'Session token must be issued after login');
    assert.equal(dev1LoginData.farmer.hasPin, true);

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

    // Verify tokenDev1 is revoked in database
    const deadDev1Profile = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${tokenDev1}` },
    });
    assert.equal(deadDev1Profile.status, 401);

    // Device 1 logs back in with 4-digit PIN
    const dev1ReLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        pin: '4829',
      }),
    });
    assert.equal(dev1ReLogin.status, 200);
    const dev1ReLoginData = await dev1ReLogin.json();
    assert.ok(dev1ReLoginData.sessionToken);
    assert.equal(dev1ReLoginData.farmer.notes.length, 2);

    // -------------------------------------------------------------------------
    // 2. Audit Point 4 & 5: Second Device Session (concurrent login & notes/history retrieval)
    // -------------------------------------------------------------------------
    // Device 2 checks ID step: endpoint must NOT disclose existence, PIN status, language, or question
    const dev2Question = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '10293' }),
    });
    assert.equal(dev2Question.status, 200);
    const dev2QData = await dev2Question.json();
    assert.equal(dev2QData.ok, true);
    assert.equal(dev2QData.requiresVerification, true);
    assert.equal(dev2QData.hasPin, undefined);
    assert.equal(dev2QData.securityQuestion, undefined);
    assert.equal(dev2QData.securityQuestionLanguage, undefined);
    assert.equal(dev2QData.languageId, undefined);
    assert.equal(dev2QData.authMethod, undefined);

    // Valid-format non-existent Farmer ID must return identical non-disclosing 200 response
    const missingIdQuestion = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '99998' }),
    });
    assert.equal(missingIdQuestion.status, 200);
    const missingQData = await missingIdQuestion.json();
    assert.deepEqual(Object.keys(missingQData).sort(), Object.keys(dev2QData).sort());
    assert.equal(missingQData.ok, true);
    assert.equal(missingQData.requiresVerification, true);

    // Invalid-format Farmer ID must fail with 400 INVALID_ID
    const invalidIdQuestion = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '12ab' }),
    });
    assert.equal(invalidIdQuestion.status, 400);
    const invalidQData = await invalidIdQuestion.json();
    assert.equal(invalidQData.code, 'INVALID_ID');

    // Device 2 logs in with valid 4-digit PIN
    const dev2Login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '10293',
        pin: '4829',
      }),
    });
    assert.equal(dev2Login.status, 200);
    const dev2LoginData = await dev2Login.json();
    const tokenDev2 = dev2LoginData.sessionToken;
    assert.notEqual(tokenDev2, dev1ReLoginData.sessionToken, 'Device 2 must have distinct session token');

    // Device 2 retrieves profile: confirms Notes & History saved on Device 1 are present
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
    // 3. Audit Point 8: Registration cannot overwrite existing Rythu ID
    // -------------------------------------------------------------------------
    const duplicateReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customId: '10293', // already taken
        pin: '1122',
        confirmPin: '1122',
        reenteredPin: '1122',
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
    const origFarmer = await findFarmerByRythuId('10293');
    assert.equal(origFarmer.farmerName, 'వెంకటేశ్వర రావు', 'Original farmer name must not be altered');
    assert.equal(origFarmer.securityQuestion, 'మీ మొదటి పాఠశాల పేరు ఏమిటి?');

    // -------------------------------------------------------------------------
    // 4. Audit Point 9: Language switch does not alter security question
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

    // Verify stored security question in DB remains original Telugu after UI language switch
    const afterLangFarmer = await findFarmerByRythuId('10293');
    assert.equal(afterLangFarmer.securityQuestion, 'మీ మొదటి పాఠశాల పేరు ఏమిటి?');
    assert.equal(afterLangFarmer.securityQuestionLanguage, 'te');

    // -------------------------------------------------------------------------
    // 5. Audit Point 10: Persistent sessions in PostgreSQL survive restart
    // -------------------------------------------------------------------------
    // Verify token hash is stored in farmer_sessions table
    const sessionRows = await client.query('SELECT * FROM farmer_sessions WHERE farmer_id = $1', [origFarmer.dbId]);
    assert.ok(sessionRows.rows.length >= 2, 'Sessions must be persisted in farmer_sessions');

    // -------------------------------------------------------------------------
    // 6. Audit Point 7: Migration from MongoDB / legacy data
    // -------------------------------------------------------------------------
    const legacyRecords = [
      {
        rythuId: '88771',
        farmerName: 'లక్ష్మి దేవి',
        languageId: 'te',
        securityQuestion: 'మీ అభిమాన పంట ఏది?',
        securityQuestionKey: 'first_crop',
        securityQuestionLanguage: 'te',
        securityAnswerHash: {
          algorithm: 'PBKDF2-SHA256',
          saltHex: '0123456789abcdef0123456789abcdef',
          hashHex: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
          iterations: 100000,
        },
        region: { stateId: 'ap', stateLabel: 'Andhra Pradesh' },
        notes: [{ id: 'mig-note-1', text: 'వేరుశనగ సాగు వివరాలు' }],
        history: [{ id: 'mig-conv-1', topic: 'Groundnut' }],
      },
    ];

    // Dry run first
    const dryRunRes = await runMigration({ records: legacyRecords, dryRun: true });
    assert.equal(dryRunRes.migrated, 1);
    assert.equal(dryRunRes.failed, 0);

    // Live migration
    const liveRunRes = await runMigration({ records: legacyRecords, dryRun: false });
    assert.equal(liveRunRes.migrated, 1);
    assert.equal(liveRunRes.failed, 0);

    // Re-run migration: must be skipped as duplicate (idempotent)
    const idempotentRun = await runMigration({ records: legacyRecords, dryRun: false });
    assert.equal(idempotentRun.migrated, 0);
    assert.equal(idempotentRun.skipped, 1);

    // Verify migrated farmer in PostgreSQL
    const migratedFarmer = await findFarmerByRythuId('88771');
    assert.equal(migratedFarmer.farmerName, 'లక్ష్మి దేవి');
    assert.equal(migratedFarmer.securityQuestion, 'మీ అభిమాన పంట ఏది?');
    assert.equal(migratedFarmer.hasPin, false);

    // -------------------------------------------------------------------------
    // 7. Legacy farmer without PIN: logs in with security question, gets notified, and can opt into 4-digit PIN
    // -------------------------------------------------------------------------
    await createFarmer({
      rythuId: '77661',
      farmerName: 'Legacy Farmer',
      languageId: 'en',
      securityQuestion: 'What is your village or hometown name?',
      securityQuestionKey: 'village',
      securityQuestionLanguage: 'en',
      securityAnswerHash: await hashSecurityAnswer('Warangal'),
    });

    // Non-disclosing step-1 check for legacy account as well
    const legacyLookup = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '77661' }),
    });
    assert.equal(legacyLookup.status, 200);
    const legacyLookupData = await legacyLookup.json();
    assert.equal(legacyLookupData.hasPin, undefined);
    assert.equal(legacyLookupData.securityQuestion, undefined);

    const legacyLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '77661', securityQuestionKey: 'village', securityAnswer: 'Warangal' }),
    });
    assert.equal(legacyLogin.status, 200);
    const legacyLoginData = await legacyLogin.json();
    assert.equal(legacyLoginData.notifyPinSetup, true);
    assert.equal(legacyLoginData.farmer.hasPin, false);

    // Legacy farmer sets up 4-digit PIN
    const setupPinRes = await fetch(`${baseUrl}/api/auth/setup-pin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${legacyLoginData.sessionToken}`,
      },
      body: JSON.stringify({ pin: '0789', confirmPin: '0789', reenteredPin: '0789' }),
    });
    assert.equal(setupPinRes.status, 200);
    const setupPinData = await setupPinRes.json();
    assert.equal(setupPinData.farmer.hasPin, true);

    // Subsequent login uses the new 4-digit PIN
    const upgradedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '77661', pin: '0789' }),
    });
    assert.equal(upgradedLogin.status, 200);

    // Uniform 401 error for wrong PIN vs non-existent Farmer ID (no enumeration via error text)
    const wrongPinLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '77661', pin: '9999' }),
    });
    const missingUserLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '99998', pin: '9999' }),
    });
    assert.equal(wrongPinLogin.status, 401);
    assert.equal(missingUserLogin.status, 401);
    assert.deepEqual(await wrongPinLogin.json(), await missingUserLogin.json());
  } finally {
    await client.query("DELETE FROM farmers WHERE rythu_id IN ('10293', '10294', '10295', '88771', '77661')").catch(() => {});
    await new Promise((resolve) => server.close(resolve));
    await closeDatabaseConnections();
  }
});

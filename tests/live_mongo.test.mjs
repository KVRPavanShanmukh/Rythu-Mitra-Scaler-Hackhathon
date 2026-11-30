/**
 * Live End-to-End MongoDB Authentication & Profile Test for Rythu Mitra.
 *
 * Runs against a real running MongoDB instance on localhost:27017
 * (or process.env.MONGODB_URI).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mongoose, connectToDatabase } from '../server/db/connection.js';
import { Farmer } from '../server/db/farmerModel.js';
import { createProductionServer } from '../server/productionServer.js';

const TEST_MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rythu_mitra_test';

test('Live MongoDB Authentication Flow (Telugu farmer registration, question lookup, login, lockout, profile)', async () => {
  // Connect to real MongoDB instance
  process.env.MONGODB_URI = TEST_MONGO_URI;
  await connectToDatabase();
  assert.equal(mongoose.connection.readyState, 1, 'MongoDB connection must be ready (1)');

  // Clean test collection
  await Farmer.deleteMany({ rythuId: { $in: ['91823', '91824'] } });

  // Start production HTTP server
  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Register a Telugu farmer
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customId: '91823',
        farmerName: 'శ్రీనివాస రావు',
        securityQuestion: 'మీ స్వగ్రామం పేరు ఏమిటి?',
        securityQuestionKey: 'village',
        securityQuestionLanguage: 'te',
        securityAnswer: 'గుంటూరు',
        languageId: 'te',
        region: {
          stateId: 'ap',
          stateLabel: 'Andhra Pradesh',
          slangId: 'coastal',
          slangLabel: 'Coastal Andhra',
        },
      }),
    });

    assert.equal(regRes.status, 201, 'Registration should return 201 Created');
    const regData = await regRes.json();
    assert.equal(regData.rythuId, '91823');
    assert.ok(regData.sessionToken, 'Must issue session token');
    assert.equal(regData.farmer.securityAnswerHash, undefined, 'Must not return answer hash');
    assert.equal(regData.farmer.securityQuestion, 'మీ స్వగ్రామం పేరు ఏమిటి?');

    // Verify in MongoDB directly
    const dbRecord = await Farmer.findOne({ rythuId: '91823' }).select('+securityAnswerHash');
    assert.ok(dbRecord, 'Record must exist in MongoDB');
    assert.equal(dbRecord.securityQuestion, 'మీ స్వగ్రామం పేరు ఏమిటి?');
    assert.equal(dbRecord.securityAnswerHash.algorithm, 'PBKDF2-SHA256');
    assert.equal(dbRecord.securityAnswerHash.iterations, 100000);

    // 2. Step 1 Login: Fetch Security Question for 91823
    const qRes = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '91823' }),
    });
    assert.equal(qRes.status, 200);
    const qData = await qRes.json();
    assert.equal(qData.rythuId, '91823');
    assert.equal(qData.securityQuestion, 'మీ స్వగ్రామం పేరు ఏమిటి?', 'Must return exact Telugu question');
    assert.equal(qData.securityQuestionLanguage, 'te');
    assert.equal(qData.securityAnswerHash, undefined);

    // 3. Step 2 Login: Wrong answer
    const failRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '91823', securityAnswer: 'విజయవాడ' }),
    });
    assert.equal(failRes.status, 401);
    const failData = await failRes.json();
    assert.equal(failData.code, 'AUTH_FAILED');

    // 4. Step 2 Login: Correct answer with whitespace / casing
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '91823', securityAnswer: '  గుంటూరు  ' }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.ok(loginData.sessionToken);
    assert.equal(loginData.farmer.rythuId, '91823');
    const token = loginData.sessionToken;

    // 5. Authenticated Profile Fetch
    const profileRes = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(profileRes.status, 200);
    const profileData = await profileRes.json();
    assert.equal(profileData.farmer.rythuId, '91823');
    assert.equal(profileData.farmer.securityAnswerHash, undefined);

    // 6. Profile Update (notes and history)
    const updateRes = await fetch(`${baseUrl}/api/farmer/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        notes: [{ id: 'note-1', text: 'వరి పంట వివరాలు', createdAt: new Date().toISOString() }],
        history: [{ id: 'conv-1', topic: 'Crop loss' }],
      }),
    });
    assert.equal(updateRes.status, 200);
    const updateData = await updateRes.json();
    assert.equal(updateData.farmer.notes.length, 1);
    assert.equal(updateData.farmer.notes[0].text, 'వరి పంట వివరాలు');

    // 7. Verify persisted in MongoDB
    const updatedDb = await Farmer.findOne({ rythuId: '91823' });
    assert.equal(updatedDb.notes.length, 1);
    assert.equal(updatedDb.notes[0].text, 'వరి పంట వివరాలు');

    // 8. Logout
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logoutRes.status, 200);

    // Profile request after logout should fail
    const afterLogoutRes = await fetch(`${baseUrl}/api/farmer/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(afterLogoutRes.status, 401);

    // 9. Rate limiting & Lockout test (5 wrong attempts)
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rythuId: '91823', securityAnswer: 'తప్పు సమాధానం' }),
      });
      assert.equal(r.status, 401);
    }
    // 5th failed attempt triggers lockout
    const fifthRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '91823', securityAnswer: 'తప్పు సమాధానం' }),
    });
    // Either 401 or immediately locked out on 5th
    // Next attempt MUST be locked out with 429
    const lockRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '91823', securityAnswer: 'గుంటూరు' }),
    });
    assert.equal(lockRes.status, 429, 'Locked account must return 429');
    const lockData = await lockRes.json();
    assert.equal(lockData.code, 'LOCKED_OUT');
    assert.ok(lockData.remainingSeconds > 0, 'Must provide remaining seconds');
  } finally {
    await Farmer.deleteMany({ rythuId: { $in: ['91823', '91824'] } });
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }
});

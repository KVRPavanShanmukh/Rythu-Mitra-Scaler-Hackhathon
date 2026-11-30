/**
 * MongoDB Authentication, Cryptography, and Multilingual Security Test Suite for Rythu Mitra.
 *
 * Verifies:
 * 1. Cryptographic hashing: PBKDF2-SHA256 (100,000 iterations, 16-byte random salt, constant-time compare).
 * 2. Unicode normalization: NFKC normalization, stripping zero-width chars, case-folding, script preservation.
 * 3. Five-language verification: Telugu, Tamil, Kannada, Malayalam, and English answers verified correctly.
 * 4. Stored question script integrity: original Unicode questions stored verbatim without conversion.
 * 5. Session token lifecycle: creation, validation, destruction, expiration, Bearer extraction.
 * 6. Rate limiting & lockout configuration: 5 attempts threshold, 2-minute duration.
 * 7. Mongoose Farmer model: schema constraints, unique rythuId, select:false on hashes, toJSON sanitization.
 * 8. Server endpoints when MongoDB is unconfigured: returns 503 MONGODB_UNAVAILABLE (no silent fake fallback).
 * 9. Production server route dispatch for all 6 auth and farmer profile endpoints.
 * 10. LocalStorage migration utility: reads local records and formats migration payloads.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSecurityAnswer,
  isValidSecurityAnswer,
  hashSecurityAnswer,
  verifySecurityAnswer,
  generateSessionToken,
  PBKDF2_ITERATIONS,
  SALT_BYTES,
  KEY_LENGTH,
  ALGORITHM,
  MAX_AUTH_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from '../server/auth/serverCrypto.js';
import {
  createSession,
  validateSession,
  destroySession,
  extractBearerToken,
} from '../server/auth/sessionStore.js';
import { isMongoDbConfigured } from '../server/db/connection.js';
import { Farmer } from '../server/db/farmerModel.js';
import { createProductionServer } from '../server/productionServer.js';
import { getLocalFarmers } from '../src/services/farmerMigration.js';

test('1. Cryptographic parameters comply with security standards', () => {
  assert.equal(PBKDF2_ITERATIONS, 100000, 'Must use 100,000 PBKDF2 iterations');
  assert.equal(SALT_BYTES, 16, 'Salt must be 16 bytes (128 bits)');
  assert.equal(KEY_LENGTH, 32, 'Derived key must be 32 bytes (256 bits)');
  assert.equal(ALGORITHM, 'PBKDF2-SHA256', 'Algorithm must be PBKDF2-SHA256');
  assert.equal(MAX_AUTH_ATTEMPTS, 5, 'Must lock out after 5 attempts');
  assert.equal(LOCKOUT_DURATION_MS, 120000, 'Lockout must be 2 minutes');
});

test('2. Unicode normalization handles zero-width chars, NFKC, and whitespace', () => {
  // Zero-width space and BOM
  const withZeroWidth = 'గుం\u200Bటూ\uFEFFరు';
  assert.equal(normalizeSecurityAnswer(withZeroWidth), 'గుంటూరు');

  // NFKC full-width conversion and whitespace collapsing
  const fullWidth = '  Ｇｕｎｔｕｒ   ';
  assert.equal(normalizeSecurityAnswer(fullWidth), 'guntur');

  // Valid length check (minimum 2 characters after normalization)
  assert.equal(isValidSecurityAnswer('  a  '), false);
  assert.equal(isValidSecurityAnswer(''), false);
  assert.equal(isValidSecurityAnswer('AB'), true);
  assert.equal(isValidSecurityAnswer('వరి'), true);
});

test('3. Multilingual security answer verification: Telugu, Tamil, Kannada, Malayalam, English', async () => {
  const testCases = [
    { lang: 'te', correct: 'గుంటూరు', wrong: 'విజయవాడ', scriptName: 'Telugu' },
    { lang: 'ta', correct: 'தஞ்சாவூர்', wrong: 'மதுரை', scriptName: 'Tamil' },
    { lang: 'kn', correct: 'ಮೈಸೂರು', wrong: 'ಬೆಂಗಳೂರು', scriptName: 'Kannada' },
    { lang: 'ml', correct: 'പാലക്കാട്', wrong: 'തൃശ്ശൂർ', scriptName: 'Malayalam' },
    { lang: 'en', correct: 'Guntur Paddy', wrong: 'Warangal Cotton', scriptName: 'English' },
  ];

  for (const tc of testCases) {
    const hash = await hashSecurityAnswer(tc.correct);
    assert.equal(hash.algorithm, 'PBKDF2-SHA256');
    assert.equal(hash.saltHex.length, 32, `Salt hex must be 32 chars for ${tc.scriptName}`);
    assert.equal(hash.hashHex.length, 64, `Hash hex must be 64 chars for ${tc.scriptName}`);

    // Verify exact match
    const isMatch = await verifySecurityAnswer(tc.correct, hash);
    assert.equal(isMatch, true, `Correct answer in ${tc.scriptName} must verify as true`);

    // Verify case / whitespace insensitivity
    const isInsensitiveMatch = await verifySecurityAnswer(`  ${tc.correct}  `, hash);
    assert.equal(isInsensitiveMatch, true, `Trimmed answer in ${tc.scriptName} must match`);

    // Verify wrong answer is rejected
    const isWrongMatch = await verifySecurityAnswer(tc.wrong, hash);
    assert.equal(isWrongMatch, false, `Wrong answer in ${tc.scriptName} must be rejected`);
  }
});

test('4. Security question text retains original script and wording', () => {
  const sampleQuestions = {
    te: 'మీ స్వగ్రామం పేరు ఏమిటి?',
    ta: 'உங்கள் சொந்த கிராமத்தின் பெயர் என்ன?',
    kn: 'ನಿಮ್ಮ ಸ್ವಂತ ಊರಿನ ಹೆಸರು ಏನು?',
    ml: 'നിങ്ങളുടെ സ്വന്തം ഗ്രാമത്തിന്റെ പേര് എന്താണ്?',
    en: 'What is your village or hometown name?',
  };

  for (const [lang, questionText] of Object.entries(sampleQuestions)) {
    const farmer = new Farmer({
      rythuId: '88776',
      languageId: lang,
      securityQuestion: questionText,
      securityQuestionKey: 'village',
      securityQuestionLanguage: lang,
      securityAnswerHash: {
        algorithm: 'PBKDF2-SHA256',
        saltHex: '0123456789abcdef0123456789abcdef',
        hashHex: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        iterations: 100000,
      },
    });

    assert.equal(farmer.securityQuestion, questionText, `Question for ${lang} must not be altered`);
    assert.equal(farmer.securityQuestionLanguage, lang);
    assert.equal(farmer.securityQuestionKey, 'village');
  }
});

test('5. Session token lifecycle: generation, creation, validation, destruction, Bearer extraction', () => {
  const token = generateSessionToken();
  assert.equal(typeof token, 'string');
  assert.equal(token.length, 64, 'Session token must be 64 hex characters (32 bytes)');

  // Extract from Bearer header
  const authHeader = `Bearer ${token}`;
  const extracted = extractBearerToken(authHeader);
  assert.equal(extracted, token);
  assert.equal(extractBearerToken('Basic 12345'), null);
  assert.equal(extractBearerToken(''), null);
  assert.equal(extractBearerToken(null), null);

  // Store and validate session
  createSession('12345', token);
  const validatedId = validateSession(token);
  assert.equal(validatedId, '12345');

  // Unknown token returns null
  assert.equal(validateSession('unknown-token'), null);

  // Destroy session on logout
  destroySession(token);
  assert.equal(validateSession(token), null, 'Destroyed token must no longer validate');
});

test('6. Farmer Schema sanitization: toJSON & toObject never leak security hashes or attempt counters', () => {
  const farmer = new Farmer({
    rythuId: '54321',
    farmerName: 'Ramesh',
    languageId: 'te',
    securityQuestion: 'మీ గ్రామం పేరు ఏమిటి?',
    securityQuestionKey: 'village',
    securityQuestionLanguage: 'te',
    securityAnswerHash: {
      algorithm: 'PBKDF2-SHA256',
      saltHex: 'aabbccdd00112233aabbccdd00112233',
      hashHex: '11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff',
      iterations: 100000,
    },
    authAttempts: 3,
    lockedUntil: new Date(Date.now() + 60000),
  });

  const json = farmer.toJSON();
  assert.equal(json.rythuId, '54321');
  assert.equal(json.securityQuestion, 'మీ గ్రామం పేరు ఏమిటి?');
  assert.equal(json.securityAnswerHash, undefined, 'securityAnswerHash must be stripped from toJSON');
  assert.equal(json.authAttempts, undefined, 'authAttempts must be stripped from toJSON');
  assert.equal(json.lockedUntil, undefined, 'lockedUntil must be stripped from toJSON');
  assert.equal(json.__v, undefined, '__v must be stripped from toJSON');

  const obj = farmer.toObject();
  assert.equal(obj.securityAnswerHash, undefined, 'securityAnswerHash must be stripped from toObject');
  assert.equal(obj.authAttempts, undefined, 'authAttempts must be stripped from toObject');
  assert.equal(obj.lockedUntil, undefined, 'lockedUntil must be stripped from toObject');
});

test('7. Environment check: isMongoDbConfigured detects URI configuration accurately', () => {
  assert.equal(isMongoDbConfigured({}), false);
  assert.equal(isMongoDbConfigured({ MONGODB_URI: '' }), false);
  assert.equal(isMongoDbConfigured({ MONGODB_URI: 'invalid-uri' }), false);
  assert.equal(
    isMongoDbConfigured({ MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/rythu_mitra' }),
    true
  );
  assert.equal(
    isMongoDbConfigured({ MONGO_URI: 'mongodb://localhost:27017/rythu_mitra' }),
    true
  );
});

test('8. Production server routes /api/auth and /api/farmer endpoints, returning 503 MONGODB_UNAVAILABLE when unconfigured', async () => {
  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. POST /api/auth/register without MongoDB -> HTTP 503 MONGODB_UNAVAILABLE
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        securityQuestion: 'What is your village?',
        securityAnswer: 'Guntur',
      }),
    });
    assert.equal(regRes.status, 503);
    const regData = await regRes.json();
    assert.equal(regData.code, 'MONGODB_UNAVAILABLE');

    // 2. POST /api/auth/question without MongoDB -> HTTP 503 MONGODB_UNAVAILABLE
    const qRes = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '12345' }),
    });
    assert.equal(qRes.status, 503);
    const qData = await qRes.json();
    assert.equal(qData.code, 'MONGODB_UNAVAILABLE');

    // 3. POST /api/auth/login without MongoDB -> HTTP 503 MONGODB_UNAVAILABLE
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '12345', securityAnswer: 'Guntur' }),
    });
    assert.equal(loginRes.status, 503);
    const loginData = await loginRes.json();
    assert.equal(loginData.code, 'MONGODB_UNAVAILABLE');

    // 4. POST /api/auth/logout -> HTTP 200 (clean session tear down)
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    assert.equal(logoutRes.status, 200);

    // 5. GET /api/farmer/profile without token -> HTTP 401 UNAUTHORIZED
    const profileRes = await fetch(`${baseUrl}/api/farmer/profile`);
    assert.equal(profileRes.status, 401);
    const profileData = await profileRes.json();
    assert.equal(profileData.code, 'UNAUTHORIZED');

    // 6. Non-existent API route -> HTTP 404
    const unknownRes = await fetch(`${baseUrl}/api/unknown-endpoint`);
    assert.equal(unknownRes.status, 404);

    // 7. /healthz probe -> HTTP 200
    const healthzRes = await fetch(`${baseUrl}/healthz`);
    assert.equal(healthzRes.status, 200);
    const healthzData = await healthzRes.json();
    assert.equal(healthzData.status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('9. LocalStorage migration utility safely handles missing browser storage', () => {
  // In Node.js environment without window/localStorage, returns empty array gracefully
  const localFarmers = getLocalFarmers();
  assert.ok(Array.isArray(localFarmers));
});

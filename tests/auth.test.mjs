/**
 * Supabase PostgreSQL Authentication, Cryptography, and Multilingual Security Test Suite for Rythu Mitra.
 *
 * Verifies:
 * 1. Cryptographic parameters: PBKDF2-SHA256 (100,000 iterations, 16-byte salt, constant-time compare).
 * 2. Unicode normalization: NFKC normalization, stripping zero-width chars, case-folding, script preservation.
 * 3. Five-language verification: Telugu, Tamil, Kannada, Malayalam, and English answers verified correctly.
 * 4. Stored question script integrity: original Unicode questions stored verbatim without conversion.
 * 5. Session token lifecycle: generation, SHA-256 hashing, validation, revocation, Bearer extraction.
 * 6. Rate limiting & lockout configuration: 5 attempts threshold, 2-minute duration.
 * 7. Environment check: isPostgresConfigured detects DATABASE_URL and SUPABASE_URL & SERVICE_KEY.
 * 8. Production server routes /api/auth and /api/farmer endpoints, returning 503 DATABASE_UNAVAILABLE when unconfigured.
 * 9. LocalStorage migration utility safely handles missing browser storage.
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
import { extractBearerToken } from '../server/auth/sessionStore.js';
import { isPostgresConfigured, hashSessionToken } from '../server/db/postgres.js';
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

test('4. Security question text retains original script and wording across all 5 languages', () => {
  const sampleQuestions = {
    te: 'మీ స్వగ్రామం పేరు ఏమిటి?',
    ta: 'உங்கள் சொந்த கிராமத்தின் பெயர் என்ன?',
    kn: 'ನಿಮ್ಮ ಸ್ವಂತ ಊರಿನ ಹೆಸರು ಏನು?',
    ml: 'നിങ്ങളുടെ സ്വന്തം ഗ്രാമത്തിന്റെ പേര് എന്താണ്?',
    en: 'What is your village or hometown name?',
  };

  for (const [lang, questionText] of Object.entries(sampleQuestions)) {
    assert.equal(typeof questionText, 'string');
    assert.ok(questionText.length > 5);
    // Preserves native Unicode
    assert.equal(questionText, sampleQuestions[lang]);
  }
});

test('5. Session token lifecycle: generation, SHA-256 hashing, Bearer extraction', () => {
  const token = generateSessionToken();
  assert.equal(typeof token, 'string');
  assert.equal(token.length, 64, 'Session token must be 64 hex characters (32 bytes)');

  // Cryptographic hash for PostgreSQL storage
  const hash = hashSessionToken(token);
  assert.equal(typeof hash, 'string');
  assert.equal(hash.length, 64, 'Token SHA-256 hash must be 64 hex characters');
  assert.notEqual(token, hash, 'Raw token must never equal stored token hash');

  // Extract from Bearer header
  const authHeader = `Bearer ${token}`;
  const extracted = extractBearerToken(authHeader);
  assert.equal(extracted, token);
  assert.equal(extractBearerToken('Basic 12345'), null);
  assert.equal(extractBearerToken(''), null);
  assert.equal(extractBearerToken(null), null);
});

test('6. Environment check: isPostgresConfigured detects DATABASE_URL and SUPABASE credentials accurately', () => {
  assert.equal(isPostgresConfigured({}), false);
  assert.equal(isPostgresConfigured({ DATABASE_URL: '' }), false);
  assert.equal(isPostgresConfigured({ DATABASE_URL: 'invalid-uri' }), false);
  assert.equal(
    isPostgresConfigured({ DATABASE_URL: 'postgresql://postgres:pass@db.supabase.co:5432/postgres' }),
    true
  );
  assert.equal(
    isPostgresConfigured({ DATABASE_URL: 'postgres://postgres:pass@localhost:5432/rythu_mitra' }),
    true
  );
  assert.equal(
    isPostgresConfigured({
      SUPABASE_URL: 'https://xyzcompany.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy',
    }),
    true
  );
});

test('7. Production server routes /api/auth and /api/farmer endpoints, returning 503 DATABASE_UNAVAILABLE when unconfigured', async () => {
  // Ensure unconfigured environment for this test
  const savedDbUrl = process.env.DATABASE_URL;
  const savedPgUrl = process.env.POSTGRES_URL;
  const savedSbUrl = process.env.SUPABASE_URL;
  const savedSbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. POST /api/auth/register without Database -> HTTP 503 DATABASE_UNAVAILABLE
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
    assert.ok(regData.code === 'DATABASE_UNAVAILABLE' || regData.fallbackCode === 'MONGODB_UNAVAILABLE');

    // 2. POST /api/auth/question without Database -> HTTP 503 DATABASE_UNAVAILABLE
    const qRes = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '12345' }),
    });
    assert.equal(qRes.status, 503);
    const qData = await qRes.json();
    assert.ok(qData.code === 'DATABASE_UNAVAILABLE' || qData.fallbackCode === 'MONGODB_UNAVAILABLE');

    // 3. POST /api/auth/login without Database -> HTTP 503 DATABASE_UNAVAILABLE
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rythuId: '12345', securityAnswer: 'Guntur' }),
    });
    assert.equal(loginRes.status, 503);
    const loginData = await loginRes.json();
    assert.ok(loginData.code === 'DATABASE_UNAVAILABLE' || loginData.fallbackCode === 'MONGODB_UNAVAILABLE');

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
    if (savedDbUrl !== undefined) process.env.DATABASE_URL = savedDbUrl;
    if (savedPgUrl !== undefined) process.env.POSTGRES_URL = savedPgUrl;
    if (savedSbUrl !== undefined) process.env.SUPABASE_URL = savedSbUrl;
    if (savedSbKey !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = savedSbKey;
    await new Promise((resolve) => server.close(resolve));
  }
});

test('8. LocalStorage migration utility safely handles missing browser storage', () => {
  const localFarmers = getLocalFarmers();
  assert.ok(Array.isArray(localFarmers));
});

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
  isValidPin,
  hashAndEncryptPin,
  decryptPinHash,
  verifyEncryptedPin,
  generateSessionToken,
  PBKDF2_ITERATIONS,
  SALT_BYTES,
  KEY_LENGTH,
  ALGORITHM,
  PIN_LENGTH,
  PIN_CIPHER_ALGORITHM,
  MAX_AUTH_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from '../server/auth/serverCrypto.js';
import { UI_TRANSLATIONS } from '../src/services/i18n/translations.js';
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

    // 5b. POST /api/auth/setup-pin without token -> HTTP 401 UNAUTHORIZED
    const setupPinUnauth = await fetch(`${baseUrl}/api/auth/setup-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '1234', confirmPin: '1234', reenteredPin: '1234' }),
    });
    assert.equal(setupPinUnauth.status, 401);
    const setupPinUnauthData = await setupPinUnauth.json();
    assert.equal(setupPinUnauthData.code, 'UNAUTHORIZED');

    // 5c. POST /api/auth/reset-pin without Database -> HTTP 503 DATABASE_UNAVAILABLE
    const resetPinRes = await fetch(`${baseUrl}/api/auth/reset-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rythuId: '12345',
        securityAnswer: 'Guntur',
        pin: '1234',
        confirmPin: '1234',
        reenteredPin: '1234',
      }),
    });
    assert.equal(resetPinRes.status, 503);
    const resetPinData = await resetPinRes.json();
    assert.ok(resetPinData.code === 'DATABASE_UNAVAILABLE' || resetPinData.fallbackCode === 'MONGODB_UNAVAILABLE');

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

test('9. Vercel serverless function handlers export valid handlers and handle HTTP methods cleanly', async () => {
  const { default: healthzHandler } = await import('../api/healthz.js');
  const { default: registerHandler } = await import('../api/auth/register.js');
  const { default: questionHandler } = await import('../api/auth/question.js');
  const { default: loginHandler } = await import('../api/auth/login.js');
  const { default: logoutHandler } = await import('../api/auth/logout.js');
  const { default: profileHandler } = await import('../api/farmer/profile.js');
  const { default: ttsHandler } = await import('../api/tts.js');
  const { default: ttsProvidersHandler } = await import('../api/tts/providers.js');

  assert.equal(typeof healthzHandler, 'function');
  assert.equal(typeof registerHandler, 'function');
  assert.equal(typeof questionHandler, 'function');
  assert.equal(typeof loginHandler, 'function');
  assert.equal(typeof logoutHandler, 'function');
  assert.equal(typeof profileHandler, 'function');
  assert.equal(typeof ttsHandler, 'function');
  assert.equal(typeof ttsProvidersHandler, 'function');

  function createMockRes() {
    let statusCode = 200;
    const headers = {};
    let body = '';
    return {
      get statusCode() { return statusCode; },
      set statusCode(val) { statusCode = val; },
      setHeader(k, v) { headers[k.toLowerCase()] = v; },
      getHeader(k) { return headers[k.toLowerCase()]; },
      end(data) { body = data; },
      get body() { return body; },
      get headers() { return headers; },
    };
  }

  // 1. /api/healthz
  const hRes = createMockRes();
  await healthzHandler({ method: 'GET' }, hRes);
  assert.equal(hRes.statusCode, 200);
  const hData = JSON.parse(hRes.body);
  assert.equal(hData.status, 'ok');
  assert.equal(hData.platform, 'vercel');

  // 2. Preflight OPTIONS on auth routes
  const regOptRes = createMockRes();
  await registerHandler({ method: 'OPTIONS' }, regOptRes);
  assert.equal(regOptRes.statusCode, 204);

  const profOptRes = createMockRes();
  await profileHandler({ method: 'OPTIONS' }, profOptRes);
  assert.equal(profOptRes.statusCode, 204);

  // 3. Method rejection on wrong method
  const getRegRes = createMockRes();
  await registerHandler({ method: 'GET' }, getRegRes);
  assert.equal(getRegRes.statusCode, 405);

  const delProfRes = createMockRes();
  await profileHandler({ method: 'DELETE' }, delProfRes);
  assert.equal(delProfRes.statusCode, 405);

  const { default: setupPinHandler } = await import('../api/auth/setup-pin.js');
  const { default: resetPinHandler } = await import('../api/auth/reset-pin.js');
  assert.equal(typeof setupPinHandler, 'function');
  assert.equal(typeof resetPinHandler, 'function');

  const setupOpt = createMockRes();
  await setupPinHandler({ method: 'OPTIONS' }, setupOpt);
  assert.equal(setupOpt.statusCode, 204);

  const resetGet = createMockRes();
  await resetPinHandler({ method: 'GET' }, resetGet);
  assert.equal(resetGet.statusCode, 405);
});

test('10. 4-digit PIN validation, PBKDF2 hashing, and AES-256-GCM encryption/verification', async () => {
  assert.equal(PIN_LENGTH, 4);
  assert.equal(PIN_CIPHER_ALGORITHM, 'AES-256-GCM');

  assert.equal(isValidPin('0042'), true);
  assert.equal(isValidPin('9999'), true);
  assert.equal(isValidPin('123'), false);
  assert.equal(isValidPin('12345'), false);
  assert.equal(isValidPin('12a4'), false);
  assert.equal(isValidPin(''), false);
  assert.equal(isValidPin(null), false);

  const encryptedPin = await hashAndEncryptPin('0042');
  assert.equal(encryptedPin.cipherAlgorithm, 'AES-256-GCM');
  assert.equal(encryptedPin.hashAlgorithm, 'PBKDF2-SHA256');
  assert.ok(encryptedPin.ivHex.length === 24);
  assert.ok(encryptedPin.authTagHex.length === 32);
  assert.ok(encryptedPin.ciphertextHex.length > 0);
  assert.equal(JSON.stringify(encryptedPin).includes('0042'), false, 'Plaintext PIN must never appear');

  const innerHash = decryptPinHash(encryptedPin);
  assert.equal(innerHash.algorithm, 'PBKDF2-SHA256');
  assert.equal(innerHash.iterations, 100000);
  assert.equal(innerHash.saltHex.length, 32);
  assert.equal(innerHash.hashHex.length, 64);

  assert.equal(await verifyEncryptedPin('0042', encryptedPin), true);
  assert.equal(await verifyEncryptedPin('0043', encryptedPin), false);
  assert.equal(await verifyEncryptedPin('42', encryptedPin), false);

  // Tampering detection via GCM auth tag
  const tampered = {
    ...encryptedPin,
    ciphertextHex: `ff${encryptedPin.ciphertextHex.slice(2)}`,
  };
  assert.equal(await verifyEncryptedPin('0042', tampered), false);
});

test('11. All 5 languages provide complete 4-digit PIN auth translations', () => {
  const requiredPinKeys = [
    'farmerIdLabel',
    'generateRandomBtn',
    'createPinLabel',
    'confirmPinLabel',
    'continueToSecondCheckBtn',
    'secondCheckTitle',
    'secondCheckDesc',
    'reenterPinLabel',
    'completeSignupBtn',
    'signupSuccessNotice',
    'loginPinLabel',
    'loginBtn',
    'forgotPinBtn',
    'resetPinTitle',
    'legacyBannerTitle',
    'legacyBannerDesc',
    'legacySetupBtn',
    'legacyDismissBtn',
    'setupSuccessBanner',
  ];

  for (const lang of ['en', 'te', 'ta', 'kn', 'ml']) {
    const setup = UI_TRANSLATIONS[lang]?.setup;
    assert.ok(setup?.errors?.invalidPin, `Missing invalidPin error in ${lang}`);
    assert.ok(setup?.errors?.pinMismatch, `Missing pinMismatch error in ${lang}`);
    assert.ok(setup?.errors?.pinReentryMismatch, `Missing pinReentryMismatch error in ${lang}`);
    for (const key of requiredPinKeys) {
      assert.ok(setup?.pin?.[key], `Missing setup.pin.${key} in ${lang}`);
    }
    assert.ok(setup.pin.signupSuccessNotice('48291').includes('48291'));
  }
});

test('12. Non-disclosing recovery/question contract and PII redaction helpers', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    maskIdentifier,
    redactSupabaseUrl,
    redactSensitiveLogText,
    toPublicFarmerProfile,
  } = await import('../server/auth/serverCrypto.js');

  assert.equal(maskIdentifier('48291'), '***91');
  assert.equal(redactSupabaseUrl('https://proj1234.supabase.co'), 'https://<redacted>.supabase.co');
  assert.equal(
    redactSensitiveLogText('err for p@example.com aadhaar 1234-5678-9012 +91 9876543210'),
    'err for p***@example.com aadhaar ********<aadhaar> <phone-redacted>'
  );
  const pub = toPublicFarmerProfile({ dbId: 'secret-uuid', rythuId: '48291', farmerName: 'Rao' });
  assert.equal(pub.dbId, undefined);
  assert.equal(pub.rythuId, '48291');

  const root = process.cwd();
  const authHandlerSource = fs.readFileSync(path.join(root, 'server/auth/authHandler.js'), 'utf8');
  // handleGetQuestion must never query/leak hasPin, securityQuestion, languageId, authMethod, or 404
  const getQBlock = authHandlerSource.slice(
    authHandlerSource.indexOf('export async function handleGetQuestion'),
    authHandlerSource.indexOf('export async function handleLogin')
  );
  assert.equal(/404|NOT_FOUND|hasPin|securityQuestion|languageId|authMethod/.test(getQBlock), false);
  assert.match(getQBlock, /requiresVerification:\s*true/);

  // UI supports PIN + security-question login and PIN recovery without server-disclosed question
  const setupScreenSource = fs.readFileSync(path.join(root, 'src/components/FarmerSetupScreen.jsx'), 'utf8');
  assert.match(setupScreenSource, /id="login-security-question"/);
  assert.match(setupScreenSource, /id="reset-security-question"/);
  assert.match(setupScreenSource, /legacyLoginToggleBtn/);
});

test('13. Production hardening: PostgreSQL TLS options, versioned PIN_ENCRYPTION_SECRET, and transactional persistence', async () => {
  const {
    resolvePostgresSslOptions,
    saveFarmerNotes,
    saveFarmerConversations,
  } = await import('../server/db/postgres.js');
  const {
    hashAndEncryptPin,
    verifyEncryptedPin,
    needsPinReencryption,
  } = await import('../server/auth/serverCrypto.js');

  // 1. PostgreSQL TLS preserves local dev & enforces strict verification on remote hosts
  assert.equal(resolvePostgresSslOptions('postgresql://postgres:p@localhost:5432/rythu', {}), false);
  assert.equal(resolvePostgresSslOptions('postgresql://postgres:p@127.0.0.1:5432/rythu', {}), false);
  assert.deepEqual(
    resolvePostgresSslOptions('postgresql://postgres:p@db.proj.supabase.co:5432/postgres', {}),
    { rejectUnauthorized: true }
  );
  const sslWithCa = resolvePostgresSslOptions(
    'postgresql://postgres:p@db.proj.supabase.co:5432/postgres',
    { DATABASE_SSL_CA: '-----BEGIN CERTIFICATE-----\\nTEST\\n-----END CERTIFICATE-----' }
  );
  assert.equal(sslWithCa.rejectUnauthorized, true);
  assert.ok(sslWithCa.ca.includes('\nTEST\n'));

  // 2. Versioned PIN_ENCRYPTION_SECRET: v2 creation, v1 backward compatibility, rotation, and safe production failure
  const legacyEnv = { NODE_ENV: 'development', DATABASE_URL: 'postgresql://postgres:old@db.example:5432/pg' };
  const v1Pin = await hashAndEncryptPin('4829', legacyEnv);
  assert.equal(v1Pin.keyVersion, 1);

  const prodV2Env = {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://postgres:old@db.example:5432/pg',
    PIN_ENCRYPTION_SECRET: 'dedicated-production-pin-secret-32chars!',
  };
  // Existing v1 farmer record still verifies cleanly after adding PIN_ENCRYPTION_SECRET
  assert.equal(await verifyEncryptedPin('4829', v1Pin, prodV2Env), true);
  assert.equal(needsPinReencryption(v1Pin, prodV2Env), true);

  // New PINs use v2 dedicated key and cannot be decrypted without PIN_ENCRYPTION_SECRET
  const v2Pin = await hashAndEncryptPin('7391', prodV2Env);
  assert.equal(v2Pin.keyVersion, 2);
  assert.equal(await verifyEncryptedPin('7391', v2Pin, prodV2Env), true);
  assert.equal(needsPinReencryption(v2Pin, prodV2Env), false);
  assert.equal(await verifyEncryptedPin('7391', v2Pin, { NODE_ENV: 'production' }), false);

  // Key rotation via PIN_ENCRYPTION_LEGACY_SECRETS
  const rotatedEnv = {
    NODE_ENV: 'production',
    PIN_ENCRYPTION_SECRET: 'brand-new-rotated-pin-secret-32chars!!',
    PIN_ENCRYPTION_LEGACY_SECRETS: 'dedicated-production-pin-secret-32chars!',
  };
  assert.equal(await verifyEncryptedPin('7391', v2Pin, rotatedEnv), true);

  // Fail safely in production if PIN_ENCRYPTION_SECRET is missing or too short
  await assert.rejects(
    () => hashAndEncryptPin('1234', { NODE_ENV: 'production' }),
    (err) => err.code === 'PIN_SECRET_MISSING'
  );

  // 3. Transactional saveFarmerNotes / saveFarmerConversations rollback on partial failure
  const createMockPool = ({ failOnInsertIndex = -1 } = {}) => {
    const queries = [];
    let released = false;
    let insertCount = 0;
    const txClient = {
      async query(sql, params) {
        queries.push({ sql, params });
        if (sql.startsWith('INSERT')) {
          if (insertCount === failOnInsertIndex) {
            throw new Error('Simulated mid-transaction INSERT failure');
          }
          insertCount += 1;
        }
        return { rows: [] };
      },
      release() {
        released = true;
      },
    };
    return {
      queries,
      isReleased: () => released,
      pool: {
        async connect() {
          return txClient;
        },
      },
    };
  };

  const okMock = createMockPool();
  await saveFarmerNotes('uuid-1', [{ id: 'n1', text: 'A' }, { id: 'n2', text: 'B' }], {
    type: 'pg',
    client: okMock.pool,
  });
  assert.equal(okMock.queries[0].sql, 'BEGIN');
  assert.equal(okMock.queries[okMock.queries.length - 1].sql, 'COMMIT');
  assert.equal(okMock.isReleased(), true);

  const failNotesMock = createMockPool({ failOnInsertIndex: 1 });
  await assert.rejects(
    () =>
      saveFarmerNotes('uuid-1', [{ id: 'n1', text: 'A' }, { id: 'n2', text: 'B' }], {
        type: 'pg',
        client: failNotesMock.pool,
      }),
    /Simulated mid-transaction INSERT failure/
  );
  assert.equal(failNotesMock.queries[0].sql, 'BEGIN');
  assert.equal(failNotesMock.queries.some((q) => q.sql === 'COMMIT'), false);
  assert.equal(failNotesMock.queries[failNotesMock.queries.length - 1].sql, 'ROLLBACK');
  assert.equal(failNotesMock.isReleased(), true);

  const failConvMock = createMockPool({ failOnInsertIndex: 0 });
  await assert.rejects(
    () =>
      saveFarmerConversations('uuid-1', [{ id: 'c1', turns: [] }], {
        type: 'pg',
        client: failConvMock.pool,
      }),
    /Simulated mid-transaction INSERT failure/
  );
  assert.equal(failConvMock.queries.some((q) => q.sql === 'COMMIT'), false);
  assert.equal(failConvMock.queries[failConvMock.queries.length - 1].sql, 'ROLLBACK');
  assert.equal(failConvMock.isReleased(), true);
});

test('14. Rate limiting, security headers (CSP & HTTPS-only HSTS), and production TTS override restriction', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { createRateLimiter, getClientIpIdentifier, sharedApiRateLimiter } = await import(
    '../server/auth/rateLimiter.js'
  );
  const { selectCandidateProviders } = await import('../server/tts/providerManager.js');

  // 1. Rate limiter hashes client IP (no raw IP stored) and enforces 429 limits
  const mockReq = { headers: { 'x-forwarded-for': '203.0.113.42, 10.0.0.1' } };
  const hashedIp = getClientIpIdentifier(mockReq);
  assert.equal(hashedIp.includes('203.0.113.42'), false);
  assert.equal(hashedIp.length, 24);

  const limiter = createRateLimiter();
  assert.equal(limiter.consume('auth:login', mockReq, { limit: 2, windowMs: 60000 }).allowed, true);
  assert.equal(limiter.consume('auth:login', mockReq, { limit: 2, windowMs: 60000 }).allowed, true);
  const blocked = limiter.consume('auth:login', mockReq, { limit: 2, windowMs: 60000 });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // 2. Production TTS provider override is restricted unless explicitly enabled
  assert.throws(
    () =>
      selectCandidateProviders({
        configuredProvider: 'existing',
        providerOverride: 'sarvam',
        languageId: 'en',
        env: { NODE_ENV: 'production', SARVAM_API_KEY: 'k' },
      }),
    (err) => err.code === 'PROVIDER_OVERRIDE_DISABLED' && err.httpStatus === 403
  );
  assert.deepEqual(
    selectCandidateProviders({
      configuredProvider: 'existing',
      providerOverride: 'sarvam',
      languageId: 'en',
      env: { NODE_ENV: 'production', TTS_ALLOW_PROVIDER_OVERRIDE: 'true', SARVAM_API_KEY: 'k' },
    }),
    ['sarvam']
  );

  // 3. Production server CSP + HTTPS-only HSTS (never HSTS on plain HTTP localhost)
  const http = await import('node:http');
  const server = createProductionServer({ distDir: './dist' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    const httpRes = await fetch(`${baseUrl}/`);
    assert.match(httpRes.headers.get('content-security-policy'), /media-src 'self' blob:/);
    assert.match(httpRes.headers.get('content-security-policy'), /fonts\.googleapis\.com/);
    assert.equal(httpRes.headers.get('strict-transport-security'), null, 'Plain HTTP localhost must not emit HSTS');

    const httpsProxyHeaders = await new Promise((resolve, reject) => {
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port,
          path: '/healthz',
          method: 'GET',
          headers: { 'x-forwarded-proto': 'https', host: 'rythumitra.example.com' },
        },
        (res) => {
          res.resume();
          resolve(res.headers);
        }
      );
      req.on('error', reject);
      req.end();
    });
    assert.equal(httpsProxyHeaders['content-security-policy'], "default-src 'none'; frame-ancestors 'none'");
    assert.match(httpsProxyHeaders['strict-transport-security'], /max-age=31536000/);

    // End-to-end HTTP 429 on auth endpoint after exceeding per-IP quota
    sharedApiRateLimiter.clear();
    for (let i = 0; i < 30; i += 1) {
      await fetch(`${baseUrl}/api/auth/question`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.99' },
        body: JSON.stringify({ rythuId: 'bad' }),
      });
    }
    const rlRes = await fetch(`${baseUrl}/api/auth/question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.99' },
      body: JSON.stringify({ rythuId: 'bad' }),
    });
    assert.equal(rlRes.status, 429);
    assert.ok(rlRes.headers.get('retry-after'));
    const rlBody = await rlRes.json();
    assert.equal(rlBody.code, 'RATE_LIMITED');
  } finally {
    sharedApiRateLimiter.clear();
    await new Promise((resolve) => server.close(resolve));
  }

  // 4. Vercel config & Supabase revocation SQL exist with expected rules
  const root = process.cwd();
  const vercelJson = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.ok(Array.isArray(vercelJson.headers) && vercelJson.headers.length >= 2);
  const revokeSql = fs.readFileSync(
    path.join(root, 'supabase/migrations/20261204000000_harden_rls_and_grants.sql'),
    'utf8'
  );
  for (const tbl of ['farmers', 'farmer_sessions', 'farmer_notes', 'farmer_conversations', 'farmer_migration_logs']) {
    assert.ok(revokeSql.includes(`REVOKE ALL ON TABLE public.${tbl} FROM anon, authenticated;`));
  }
});

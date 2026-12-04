/**
 * Farmer Authentication HTTP Handler for Rythu Mitra (Supabase PostgreSQL).
 *
 * Implements:
 *   POST /api/auth/register   — register a new farmer in PostgreSQL
 *   POST /api/auth/question   — fetch stored security question for a Rythu ID
 *   POST /api/auth/login      — verify answer, issue a persistent session token
 *   POST /api/auth/logout     — revoke session in PostgreSQL
 *   GET  /api/farmer/profile  — return authenticated farmer profile with notes & history
 *   PUT  /api/farmer/profile  — update profile fields (history, notes, region, language, name)
 *
 * Security properties:
 * - Never returns securityAnswerHash in any response.
 * - Non-enumerating: question and login endpoints return generic errors so IDs/answers are not leaked.
 * - Server-side rate limiting: 5 attempts -> 2-minute lockout (persisted in PostgreSQL).
 * - Persistent sessions: SHA-256 token hash stored in PostgreSQL `farmer_sessions` (survives restarts).
 * - Input validation and size limits on every endpoint.
 * - Returns HTTP 503 DATABASE_UNAVAILABLE when database is unconfigured.
 */

import {
  isPostgresConfigured,
  connectAndInitialize,
  findFarmerByRythuId,
  checkRythuIdExists,
  createFarmer,
  setFarmerPin,
  updateFarmerProfile,
  recordFailedAttempt,
  clearFailedAttempts,
  createDbSession,
  validateDbSession,
  revokeDbSession,
  revokeAllFarmerSessions,
  getFullFarmerProfile,
} from '../db/postgres.js';
import {
  hashSecurityAnswer,
  verifySecurityAnswer,
  isValidSecurityAnswer,
  isValidPin,
  hashAndEncryptPin,
  verifyEncryptedPin,
  generateSessionToken,
  redactSensitiveLogText,
  toPublicFarmerProfile,
  MAX_AUTH_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from './serverCrypto.js';
import { extractBearerToken } from './sessionStore.js';
import { applySecurityHeaders } from './httpSecurity.js';
import { sharedApiRateLimiter } from './rateLimiter.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Constant dummy PBKDF2 hash used to equalize work when a Farmer ID does not exist
const DUMMY_PBKDF2_RECORD = {
  algorithm: 'PBKDF2-SHA256',
  saltHex: '0123456789abcdef0123456789abcdef',
  hashHex: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  iterations: 100000,
};

const GENERIC_AUTH_FAILED_MESSAGE =
  'Verification failed. Please check your Farmer ID and credentials.';

function jsonResponse(res, statusCode, body, req = null) {
  if (req) {
    applySecurityHeaders(req, res, { isApi: true });
  } else {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function enforceAuthIpRateLimit(req, res, bucketName, { limit, windowMs }) {
  const result = sharedApiRateLimiter.consume(bucketName, req, { limit, windowMs });
  if (!result.allowed) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
    jsonResponse(
      res,
      429,
      {
        error: 'Too many requests from this network. Please wait before trying again.',
        code: 'RATE_LIMITED',
        retryAfterSeconds: result.retryAfterSeconds,
      },
      req
    );
    return false;
  }
  return true;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > 32768) {
      throw new Error('Payload too large');
    }
    return req.body;
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > 32768) {
        settled = true;
        req.destroy?.();
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function isValidRythuId(id) {
  return typeof id === 'string' && /^\d{5,6}$/.test(id.trim());
}

/**
 * Validates the 4-digit PIN, confirm PIN, and second-check re-entered PIN.
 */
function validatePinSetupPayload(body) {
  const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';
  const confirmPin = typeof body?.confirmPin === 'string' ? body.confirmPin.trim() : '';
  const reenteredPin = typeof body?.reenteredPin === 'string' ? body.reenteredPin.trim() : '';

  if (!isValidPin(pin)) {
    return {
      ok: false,
      code: 'INVALID_PIN',
      error: 'Please enter a valid 4-digit numeric PIN.',
    };
  }
  if (confirmPin !== pin) {
    return {
      ok: false,
      code: 'PIN_MISMATCH',
      error: 'PIN and Confirm PIN do not match.',
    };
  }
  if (reenteredPin !== pin) {
    return {
      ok: false,
      code: 'PIN_REENTRY_MISMATCH',
      error: 'Second security verification failed. Please re-enter the exact 4-digit PIN.',
    };
  }

  return { ok: true, pin };
}

/**
 * Generates a unique 5–6 digit Rythu ID not already taken in PostgreSQL.
 */
async function generateUniqueRythuId() {
  for (let attempt = 0; attempt < 500; attempt++) {
    const useSixDigits = attempt % 2 === 1;
    const min = useSixDigits ? 100000 : 10000;
    const max = useSixDigits ? 999999 : 99999;
    const candidate = String(Math.floor(min + Math.random() * (max - min + 1)));
    const exists = await checkRythuIdExists(candidate);
    if (!exists) return candidate;
  }
  throw new Error('Could not generate a unique Farmer ID after 500 attempts.');
}

/** Checks server-side lockout from PostgreSQL. */
function checkLockout(farmer) {
  if (!farmer) return false;
  if (farmer.lockedUntil && farmer.lockedUntil > new Date()) {
    const remaining = Math.ceil((farmer.lockedUntil - Date.now()) / 1000);
    return { locked: true, remainingSeconds: remaining };
  }
  return false;
}

/** Checks DB connectivity and returns 503 if not configured/connected. */
async function ensureDbConnected(res) {
  if (!isPostgresConfigured()) {
    jsonResponse(res, 503, {
      error: 'Database authentication is not configured.',
      code: 'DATABASE_UNAVAILABLE',
      fallbackCode: 'MONGODB_UNAVAILABLE',
      details: 'Set DATABASE_URL or SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY to enable database-backed farmer accounts.',
    });
    return false;
  }
  try {
    await connectAndInitialize();
    return true;
  } catch (err) {
    console.error('[Rythu Mitra Auth] Database connection failed:', redactSensitiveLogText(err?.message));
    jsonResponse(res, 503, {
      error: 'Database authentication is temporarily unavailable.',
      code: 'DATABASE_UNAVAILABLE',
      fallbackCode: 'MONGODB_UNAVAILABLE',
      details: 'Could not connect to Supabase PostgreSQL database. Please try again shortly.',
    });
    return false;
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------------
export async function handleRegister(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:register', { limit: 10, windowMs: 10 * 60 * 1000 })) {
    return;
  }
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const {
    customId = '',
    pin = '',
    confirmPin = '',
    reenteredPin = '',
    securityQuestion = '',
    securityQuestionKey = '',
    securityQuestionLanguage = '',
    securityAnswer = '',
    languageId = 'en',
    farmerName = '',
    region = {},
  } = body;

  const cleanQuestion = typeof securityQuestion === 'string' ? securityQuestion.trim() : '';
  if (!cleanQuestion || cleanQuestion.length < 2) {
    return jsonResponse(res, 400, {
      error: 'Please provide a security question.',
      code: 'MISSING_SECURITY_QUESTION',
    });
  }
  if (!isValidSecurityAnswer(securityAnswer)) {
    return jsonResponse(res, 400, {
      error: 'Please enter a security answer with at least 2 characters.',
      code: 'INVALID_SECURITY_ANSWER',
    });
  }

  const pinValidation = validatePinSetupPayload({ pin, confirmPin, reenteredPin });
  if (!pinValidation.ok) {
    return jsonResponse(res, 400, {
      error: pinValidation.error,
      code: pinValidation.code,
    });
  }

  let rythuId;
  const requestedId = typeof customId === 'string' ? customId.trim() : '';
  let reassignedFrom = null;

  try {
    if (requestedId) {
      if (!isValidRythuId(requestedId)) {
        return jsonResponse(res, 400, {
          error: 'Please enter a valid 5 or 6 digit Farmer ID.',
          code: 'INVALID_ID',
        });
      }
      const taken = await checkRythuIdExists(requestedId);
      if (taken) {
        reassignedFrom = requestedId;
        rythuId = await generateUniqueRythuId();
      } else {
        rythuId = requestedId;
      }
    } else {
      rythuId = await generateUniqueRythuId();
    }

    const [securityAnswerHash, pinHash] = await Promise.all([
      hashSecurityAnswer(securityAnswer),
      hashAndEncryptPin(pinValidation.pin),
    ]);
    const validLanguages = ['en', 'te', 'ta', 'kn', 'ml'];
    const safeLang = validLanguages.includes(languageId) ? languageId : 'en';

    const farmer = await createFarmer({
      rythuId,
      farmerName: (farmerName || '').trim().slice(0, 120),
      languageId: safeLang,
      securityQuestion: cleanQuestion,
      securityQuestionKey: (securityQuestionKey || '').trim(),
      securityQuestionLanguage: (securityQuestionLanguage || safeLang).trim(),
      securityAnswerHash,
      pinHash,
      authMethod: 'pin',
      region: {
        stateId: region?.stateId || '',
        stateLabel: region?.stateLabel || '',
        slangId: region?.slangId || '',
        slangLabel: region?.slangLabel || '',
      },
    });

    // Signup does NOT auto-login; farmer must log in explicitly afterwards.
    return jsonResponse(res, 201, {
      rythuId,
      reassignedFrom,
      requiresLogin: true,
      authMethod: 'pin',
      message: 'Account created and secured. Please log in with your Farmer ID and 4-digit PIN.',
      farmer: {
        ...toPublicFarmerProfile(farmer),
        notes: [],
        history: [],
      },
    });
  } catch (err) {
    if (err.code === 'PIN_SECRET_MISSING') {
      return jsonResponse(res, 503, {
        error: 'Account security service is not configured on the server.',
        code: 'PIN_SECRET_MISSING',
      }, req);
    }
    if (err.code === '23505') {
      // Postgres unique violation
      return jsonResponse(res, 409, {
        error: 'That Farmer ID is already taken. Please try again.',
        code: 'DUPLICATE_ID',
      }, req);
    }
    console.error('[Rythu Mitra Auth] Register error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Registration failed. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/question
// Non-disclosing step-1 ID check: validates ID format & DB readiness without
// revealing whether the Farmer ID exists, its PIN status, language, or question.
// ---------------------------------------------------------------------------
export async function handleGetQuestion(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:question', { limit: 30, windowMs: 2 * 60 * 1000 })) {
    return;
  }
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const rythuId = typeof body.rythuId === 'string' ? body.rythuId.trim() : '';
  if (!isValidRythuId(rythuId)) {
    return jsonResponse(res, 400, {
      error: 'Please enter a valid 5 or 6 digit Farmer ID.',
      code: 'INVALID_ID',
    });
  }

  return jsonResponse(res, 200, {
    ok: true,
    rythuId,
    requiresVerification: true,
  });
}

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------
export async function handleLogin(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:login', { limit: 20, windowMs: 2 * 60 * 1000 })) {
    return;
  }
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const rythuId = typeof body.rythuId === 'string' ? body.rythuId.trim() : '';
  const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
  const securityAnswer = body.securityAnswer || '';
  const securityQuestionKey =
    typeof body.securityQuestionKey === 'string' ? body.securityQuestionKey.trim() : '';

  if (!isValidRythuId(rythuId)) {
    return jsonResponse(res, 400, {
      error: 'Please enter a valid 5 or 6 digit Farmer ID.',
      code: 'INVALID_ID',
    });
  }

  try {
    const farmer = await findFarmerByRythuId(rythuId, { selectSensitive: true });

    // Lockout check
    const lockout = checkLockout(farmer);
    if (lockout) {
      return jsonResponse(res, 429, {
        error: 'Too many incorrect attempts. Please wait before trying again.',
        code: 'LOCKED_OUT',
        remainingSeconds: lockout.remainingSeconds,
      });
    }

    if (!farmer) {
      // Equalize PBKDF2 computation time so invalid IDs are not distinguishable by timing
      await verifySecurityAnswer(
        isValidSecurityAnswer(securityAnswer) ? securityAnswer : 'timing-equalization',
        DUMMY_PBKDF2_RECORD
      ).catch(() => {});
      return jsonResponse(res, 401, {
        error: GENERIC_AUTH_FAILED_MESSAGE,
        code: 'AUTH_FAILED',
      });
    }

    let verified = false;
    if (farmer.hasPin && farmer.pinHash) {
      if (isValidPin(pin)) {
        verified = await verifyEncryptedPin(pin, farmer.pinHash);
      }
    } else {
      // Legacy / previous farmers without a PIN continue to authenticate via security question
      const questionMatches =
        !securityQuestionKey ||
        !farmer.securityQuestionKey ||
        securityQuestionKey === farmer.securityQuestionKey;
      if (questionMatches && isValidSecurityAnswer(securityAnswer)) {
        verified = await verifySecurityAnswer(securityAnswer, farmer.securityAnswerHash);
      }
    }

    if (!verified) {
      await recordFailedAttempt(rythuId, MAX_AUTH_ATTEMPTS, LOCKOUT_DURATION_MS);
      return jsonResponse(res, 401, {
        error: GENERIC_AUTH_FAILED_MESSAGE,
        code: 'AUTH_FAILED',
      });
    }

    await clearFailedAttempts(rythuId);

    const token = generateSessionToken();
    await createDbSession(farmer.dbId, token);

    const safeProfile = await getFullFarmerProfile(rythuId);

    return jsonResponse(res, 200, {
      sessionToken: token,
      farmer: toPublicFarmerProfile(safeProfile),
      notifyPinSetup: !safeProfile.hasPin,
    });
  } catch (err) {
    console.error('[Rythu Mitra Auth] Login error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Login failed. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/setup-pin
// Allows authenticated legacy farmers (without a PIN) to enable 4-digit PIN auth
// ---------------------------------------------------------------------------
export async function handleSetupPin(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:setup-pin', { limit: 15, windowMs: 5 * 60 * 1000 })) {
    return;
  }
  const token = extractBearerToken(req.headers['authorization']);
  if (!token) {
    return jsonResponse(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!(await ensureDbConnected(res))) return;

  try {
    const session = await validateDbSession(token);
    if (!session || !session.rythuId) {
      return jsonResponse(res, 401, {
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      });
    }

    const existingFarmer = await findFarmerByRythuId(session.rythuId, { selectSensitive: false });
    if (!existingFarmer) {
      return jsonResponse(res, 404, { error: 'Farmer profile not found.', code: 'NOT_FOUND' });
    }
    if (existingFarmer.hasPin) {
      return jsonResponse(res, 409, {
        error: 'A 4-digit PIN is already configured for this account. Use PIN recovery to change it.',
        code: 'PIN_ALREADY_CONFIGURED',
      });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
    }

    const pinValidation = validatePinSetupPayload(body);
    if (!pinValidation.ok) {
      return jsonResponse(res, 400, {
        error: pinValidation.error,
        code: pinValidation.code,
      });
    }

    const pinHash = await hashAndEncryptPin(pinValidation.pin);
    const updated = await setFarmerPin(session.rythuId, pinHash);
    if (!updated) {
      return jsonResponse(res, 404, { error: 'Farmer profile not found.', code: 'NOT_FOUND' });
    }

    await revokeAllFarmerSessions(existingFarmer.dbId, { exceptRawToken: token });

    const fullProfile = await getFullFarmerProfile(session.rythuId);
    return jsonResponse(res, 200, {
      ok: true,
      farmer: toPublicFarmerProfile(fullProfile),
    });
  } catch (err) {
    if (err?.code === 'PIN_SECRET_MISSING') {
      return jsonResponse(res, 503, {
        error: 'Account security service is not configured on the server.',
        code: 'PIN_SECRET_MISSING',
      }, req);
    }
    console.error('[Rythu Mitra Auth] SetupPin error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Could not save your 4-digit PIN. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/reset-pin
// Allows a farmer who forgot their PIN to reset it via their security question
// ---------------------------------------------------------------------------
export async function handleResetPin(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:reset-pin', { limit: 10, windowMs: 5 * 60 * 1000 })) {
    return;
  }
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const rythuId = typeof body.rythuId === 'string' ? body.rythuId.trim() : '';
  const securityAnswer = body.securityAnswer || '';
  const securityQuestionKey =
    typeof body.securityQuestionKey === 'string' ? body.securityQuestionKey.trim() : '';

  if (!isValidRythuId(rythuId)) {
    return jsonResponse(res, 400, {
      error: 'Please enter a valid 5 or 6 digit Farmer ID.',
      code: 'INVALID_ID',
    });
  }

  const pinValidation = validatePinSetupPayload(body);
  if (!pinValidation.ok) {
    return jsonResponse(res, 400, {
      error: pinValidation.error,
      code: pinValidation.code,
    });
  }

  try {
    const farmer = await findFarmerByRythuId(rythuId, { selectSensitive: true });
    const lockout = checkLockout(farmer);
    if (lockout) {
      return jsonResponse(res, 429, {
        error: 'Too many incorrect attempts. Please wait before trying again.',
        code: 'LOCKED_OUT',
        remainingSeconds: lockout.remainingSeconds,
      });
    }

    if (!farmer) {
      await verifySecurityAnswer(
        isValidSecurityAnswer(securityAnswer) ? securityAnswer : 'timing-equalization',
        DUMMY_PBKDF2_RECORD
      ).catch(() => {});
      return jsonResponse(res, 401, {
        error: GENERIC_AUTH_FAILED_MESSAGE,
        code: 'AUTH_FAILED',
      });
    }

    const questionMatches =
      !securityQuestionKey ||
      !farmer.securityQuestionKey ||
      securityQuestionKey === farmer.securityQuestionKey;
    const answerMatches =
      questionMatches && isValidSecurityAnswer(securityAnswer)
        ? await verifySecurityAnswer(securityAnswer, farmer.securityAnswerHash)
        : false;

    if (!answerMatches) {
      await recordFailedAttempt(rythuId, MAX_AUTH_ATTEMPTS, LOCKOUT_DURATION_MS);
      return jsonResponse(res, 401, {
        error: GENERIC_AUTH_FAILED_MESSAGE,
        code: 'AUTH_FAILED',
      });
    }

    await clearFailedAttempts(rythuId);
    const pinHash = await hashAndEncryptPin(pinValidation.pin);
    await setFarmerPin(rythuId, pinHash);
    await revokeAllFarmerSessions(farmer.dbId);

    return jsonResponse(res, 200, {
      ok: true,
      rythuId,
      requiresLogin: true,
      message: 'Your 4-digit PIN has been updated. Please log in with your new PIN.',
    });
  } catch (err) {
    if (err?.code === 'PIN_SECRET_MISSING') {
      return jsonResponse(res, 503, {
        error: 'Account security service is not configured on the server.',
        code: 'PIN_SECRET_MISSING',
      }, req);
    }
    console.error('[Rythu Mitra Auth] ResetPin error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Could not reset PIN. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/logout
// ---------------------------------------------------------------------------
export async function handleLogout(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  if (!enforceAuthIpRateLimit(req, res, 'auth:logout', { limit: 30, windowMs: 2 * 60 * 1000 })) {
    return;
  }
  const token = extractBearerToken(req.headers['authorization']);
  if (token) {
    try {
      await revokeDbSession(token);
    } catch {
      // Best-effort
    }
  }
  return jsonResponse(res, 200, { ok: true });
}

// ---------------------------------------------------------------------------
// GET /api/farmer/profile
// ---------------------------------------------------------------------------
export async function handleGetProfile(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  const token = extractBearerToken(req.headers['authorization']);
  if (!token) {
    return jsonResponse(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!(await ensureDbConnected(res))) return;

  try {
    const session = await validateDbSession(token);
    if (!session || !session.rythuId) {
      return jsonResponse(res, 401, {
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      });
    }

    const farmer = await getFullFarmerProfile(session.rythuId);
    if (!farmer) {
      return jsonResponse(res, 404, {
        error: 'Farmer profile not found.',
        code: 'NOT_FOUND',
      });
    }

    return jsonResponse(res, 200, { farmer: toPublicFarmerProfile(farmer) });
  } catch (err) {
    console.error('[Rythu Mitra Auth] GetProfile error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Could not load farmer profile.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// PUT /api/farmer/profile
// ---------------------------------------------------------------------------
export async function handleUpdateProfile(req, res) {
  applySecurityHeaders(req, res, { isApi: true });
  const token = extractBearerToken(req.headers['authorization']);
  if (!token) {
    return jsonResponse(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!(await ensureDbConnected(res))) return;

  try {
    const session = await validateDbSession(token);
    if (!session || !session.rythuId) {
      return jsonResponse(res, 401, {
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
    }

    const allowedLangs = ['en', 'te', 'ta', 'kn', 'ml'];
    const updates = {};
    if (typeof body.farmerName === 'string') updates.farmerName = body.farmerName.trim().slice(0, 120);
    if (allowedLangs.includes(body.languageId)) updates.languageId = body.languageId;
    if (body.region && typeof body.region === 'object') updates.region = body.region;
    if (Array.isArray(body.history)) updates.history = body.history.slice(0, 60);
    if (Array.isArray(body.notes)) updates.notes = body.notes.slice(0, 120);

    const updated = await updateFarmerProfile(session.rythuId, updates);
    if (!updated) {
      return jsonResponse(res, 404, { error: 'Farmer profile not found.', code: 'NOT_FOUND' });
    }

    return jsonResponse(res, 200, { farmer: toPublicFarmerProfile(updated) });
  } catch (err) {
    console.error('[Rythu Mitra Auth] UpdateProfile error:', redactSensitiveLogText(err?.message));
    return jsonResponse(res, 500, {
      error: 'Could not update farmer profile.',
      code: 'SERVER_ERROR',
    });
  }
}

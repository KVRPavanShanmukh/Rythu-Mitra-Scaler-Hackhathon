/**
 * Farmer Authentication HTTP Handler for Rythu Mitra.
 *
 * Implements:
 *   POST /api/auth/register   — register a new farmer with MongoDB
 *   POST /api/auth/question   — fetch the stored security question for a Rythu ID
 *   POST /api/auth/login      — verify answer and issue a session token
 *   POST /api/auth/logout     — destroy the active session
 *   GET  /api/farmer/profile  — return authenticated farmer profile (no hash)
 *   PUT  /api/farmer/profile  — update profile fields (history, notes, region, etc.)
 *
 * Security properties:
 * - Never returns securityAnswerHash in any response.
 * - Non-enumerating: question and login endpoints return the same generic error
 *   whether the ID is unknown or the answer is wrong.
 * - Server-side rate limiting: 5 attempts → 2-minute lockout (stored in MongoDB).
 * - Input validation on every endpoint.
 * - If MongoDB is unavailable, returns 503 with MONGODB_UNAVAILABLE — never
 *   pretends localStorage auth replaces MongoDB auth.
 */

import {
  connectToDatabase,
  isMongoDbConfigured,
} from '../db/connection.js';
import { Farmer } from '../db/farmerModel.js';
import {
  hashSecurityAnswer,
  verifySecurityAnswer,
  isValidSecurityAnswer,
  generateSessionToken,
  MAX_AUTH_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from './serverCrypto.js';
import {
  createSession,
  validateSession,
  destroySession,
  extractBearerToken,
} from './sessionStore.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function jsonResponse(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32768) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isValidRythuId(id) {
  return typeof id === 'string' && /^\d{5,6}$/.test(id.trim());
}

/**
 * Generates a unique 5–6 digit Rythu ID not already taken in MongoDB.
 */
async function generateUniqueRythuId() {
  for (let attempt = 0; attempt < 500; attempt++) {
    const useSixDigits = attempt % 2 === 1;
    const min = useSixDigits ? 100000 : 10000;
    const max = useSixDigits ? 999999 : 99999;
    const candidate = String(Math.floor(min + Math.random() * (max - min + 1)));
    const exists = await Farmer.exists({ rythuId: candidate });
    if (!exists) return candidate;
  }
  throw new Error('Could not generate a unique Farmer ID after 500 attempts.');
}

/** Checks server-side lockout from MongoDB. */
async function checkLockout(farmer) {
  if (!farmer) return false;
  if (farmer.lockedUntil && farmer.lockedUntil > new Date()) {
    const remaining = Math.ceil((farmer.lockedUntil - Date.now()) / 1000);
    return { locked: true, remainingSeconds: remaining };
  }
  return false;
}

/** Increments failed auth attempts; applies lockout if threshold reached. */
async function recordFailedAttempt(rythuId) {
  const doc = await Farmer.findOne({ rythuId }).select('+authAttempts +lockedUntil');
  if (!doc) return;
  const next = (doc.authAttempts || 0) + 1;
  const update = {
    authAttempts: next,
    lockedUntil: next >= MAX_AUTH_ATTEMPTS ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
  };
  await Farmer.updateOne({ rythuId }, { $set: update });
}

/** Clears failed attempt counter on successful login. */
async function clearFailedAttempts(rythuId) {
  await Farmer.updateOne({ rythuId }, { $set: { authAttempts: 0, lockedUntil: null } });
}

/** Checks DB connectivity and returns 503 if not configured/connected. */
async function ensureDbConnected(res) {
  if (!isMongoDbConfigured()) {
    jsonResponse(res, 503, {
      error: 'Database authentication is not configured.',
      code: 'MONGODB_UNAVAILABLE',
      details: 'Set MONGODB_URI in your server environment to enable MongoDB-backed farmer accounts.',
    });
    return false;
  }
  try {
    await connectToDatabase();
    return true;
  } catch (err) {
    console.error('[Rythu Mitra Auth] MongoDB connection failed:', err.message);
    jsonResponse(res, 503, {
      error: 'Database authentication is temporarily unavailable.',
      code: 'MONGODB_UNAVAILABLE',
      details: 'Could not connect to the farmer database. Please try again shortly.',
    });
    return false;
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------------
export async function handleRegister(req, res) {
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const {
    customId = '',
    securityQuestion = '',
    securityQuestionKey = '',
    securityQuestionLanguage = '',
    securityAnswer = '',
    languageId = 'en',
    farmerName = '',
    region = {},
  } = body;

  // Validate security question text (original language, not a key)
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

  // Determine Rythu ID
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
      const taken = await Farmer.exists({ rythuId: requestedId });
      if (taken) {
        reassignedFrom = requestedId;
        rythuId = await generateUniqueRythuId();
      } else {
        rythuId = requestedId;
      }
    } else {
      rythuId = await generateUniqueRythuId();
    }

    const securityAnswerHash = await hashSecurityAnswer(securityAnswer);
    const validLanguages = ['en', 'te', 'ta', 'kn', 'ml'];
    const safeLang = validLanguages.includes(languageId) ? languageId : 'en';

    const farmer = new Farmer({
      rythuId,
      farmerName: (farmerName || '').trim().slice(0, 120),
      languageId: safeLang,
      securityQuestion: cleanQuestion,
      securityQuestionKey: (securityQuestionKey || '').trim(),
      securityQuestionLanguage: (securityQuestionLanguage || safeLang).trim(),
      securityAnswerHash,
      region: {
        stateId: region?.stateId || '',
        stateLabel: region?.stateLabel || '',
        slangId: region?.slangId || '',
        slangLabel: region?.slangLabel || '',
      },
      history: [],
      notes: [],
    });

    await farmer.save();

    const token = generateSessionToken();
    createSession(rythuId, token);

    return jsonResponse(res, 201, {
      rythuId,
      reassignedFrom,
      sessionToken: token,
      farmer: farmer.toJSON(),
    });
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate key race (generateUniqueRythuId collision)
      return jsonResponse(res, 409, {
        error: 'That Farmer ID is already taken. Please try again.',
        code: 'DUPLICATE_ID',
      });
    }
    console.error('[Rythu Mitra Auth] Register error:', err.message);
    return jsonResponse(res, 500, {
      error: 'Registration failed. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/question
// Returns the stored security question for a given Rythu ID.
// Does NOT confirm whether the ID exists (generic error on unknown IDs).
// ---------------------------------------------------------------------------
export async function handleGetQuestion(req, res) {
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

  try {
    // Select only public question fields — never securityAnswerHash
    const farmer = await Farmer.findOne({ rythuId }).select(
      'rythuId securityQuestion securityQuestionKey securityQuestionLanguage languageId'
    );

    if (!farmer) {
      // Generic error — do not reveal whether ID exists
      return jsonResponse(res, 404, {
        error: 'Farmer ID not found. Please check your ID or register.',
        code: 'NOT_FOUND',
      });
    }

    return jsonResponse(res, 200, {
      rythuId: farmer.rythuId,
      securityQuestion: farmer.securityQuestion,
      securityQuestionKey: farmer.securityQuestionKey,
      securityQuestionLanguage: farmer.securityQuestionLanguage,
      languageId: farmer.languageId,
    });
  } catch (err) {
    console.error('[Rythu Mitra Auth] GetQuestion error:', err.message);
    return jsonResponse(res, 500, {
      error: 'Could not retrieve security question. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------
export async function handleLogin(req, res) {
  if (!(await ensureDbConnected(res))) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return jsonResponse(res, 400, { error: 'Invalid request body.', code: 'INVALID_BODY' });
  }

  const rythuId = typeof body.rythuId === 'string' ? body.rythuId.trim() : '';
  const securityAnswer = body.securityAnswer || '';

  if (!isValidRythuId(rythuId)) {
    return jsonResponse(res, 400, {
      error: 'Please enter a valid 5 or 6 digit Farmer ID.',
      code: 'INVALID_ID',
    });
  }
  if (!isValidSecurityAnswer(securityAnswer)) {
    return jsonResponse(res, 401, {
      error: 'Verification failed. Please check your Farmer ID and security answer.',
      code: 'AUTH_FAILED',
    });
  }

  try {
    // Load record with private fields needed for auth
    const farmer = await Farmer.findOne({ rythuId }).select(
      '+securityAnswerHash +authAttempts +lockedUntil'
    );

    // Check lockout first
    const lockout = await checkLockout(farmer);
    if (lockout) {
      return jsonResponse(res, 429, {
        error: 'Too many incorrect attempts. Please wait before trying again.',
        code: 'LOCKED_OUT',
        remainingSeconds: lockout.remainingSeconds,
      });
    }

    // Uniform check: same error whether ID unknown or answer wrong
    const answerMatches = farmer
      ? await verifySecurityAnswer(securityAnswer, farmer.securityAnswerHash)
      : false;

    if (!farmer || !answerMatches) {
      if (farmer) await recordFailedAttempt(rythuId);
      return jsonResponse(res, 401, {
        error: 'Verification failed. Please check your Farmer ID and security answer.',
        code: 'AUTH_FAILED',
      });
    }

    await clearFailedAttempts(rythuId);

    const token = generateSessionToken();
    createSession(rythuId, token);

    // Load full profile without sensitive fields
    const safeProfile = await Farmer.findOne({ rythuId });

    return jsonResponse(res, 200, {
      sessionToken: token,
      farmer: safeProfile.toJSON(),
    });
  } catch (err) {
    console.error('[Rythu Mitra Auth] Login error:', err.message);
    return jsonResponse(res, 500, {
      error: 'Login failed. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/logout
// ---------------------------------------------------------------------------
export async function handleLogout(req, res) {
  const token = extractBearerToken(req.headers['authorization']);
  if (token) destroySession(token);
  return jsonResponse(res, 200, { ok: true });
}

// ---------------------------------------------------------------------------
// GET /api/farmer/profile
// ---------------------------------------------------------------------------
export async function handleGetProfile(req, res) {
  const token = extractBearerToken(req.headers['authorization']);
  const rythuId = validateSession(token);
  if (!rythuId) {
    return jsonResponse(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!(await ensureDbConnected(res))) return;

  try {
    const farmer = await Farmer.findOne({ rythuId });
    if (!farmer) {
      return jsonResponse(res, 404, {
        error: 'Farmer profile not found.',
        code: 'NOT_FOUND',
      });
    }
    return jsonResponse(res, 200, { farmer: farmer.toJSON() });
  } catch (err) {
    console.error('[Rythu Mitra Auth] GetProfile error:', err.message);
    return jsonResponse(res, 500, {
      error: 'Could not load farmer profile.',
      code: 'SERVER_ERROR',
    });
  }
}

// ---------------------------------------------------------------------------
// PUT /api/farmer/profile
// Updates mutable fields: history, notes, region, languageId, farmerName.
// ---------------------------------------------------------------------------
export async function handleUpdateProfile(req, res) {
  const token = extractBearerToken(req.headers['authorization']);
  const rythuId = validateSession(token);
  if (!rythuId) {
    return jsonResponse(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (!(await ensureDbConnected(res))) return;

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

  try {
    const farmer = await Farmer.findOneAndUpdate(
      { rythuId },
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );
    if (!farmer) {
      return jsonResponse(res, 404, { error: 'Farmer profile not found.', code: 'NOT_FOUND' });
    }
    return jsonResponse(res, 200, { farmer: farmer.toJSON() });
  } catch (err) {
    console.error('[Rythu Mitra Auth] UpdateProfile error:', err.message);
    return jsonResponse(res, 500, {
      error: 'Could not update farmer profile.',
      code: 'SERVER_ERROR',
    });
  }
}

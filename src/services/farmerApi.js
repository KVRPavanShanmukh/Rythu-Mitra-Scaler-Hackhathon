/**
 * Farmer Profile, Verification, and Local Cache Storage Service.
 *
 * Organized behind async CRUD/auth interfaces (`registerFarmer`, `authenticateFarmer`,
 * `fetchFarmerById`, `updateFarmerProfile`, `logoutFarmerSession`) so a future MongoDB
 * backend can replace browser `localStorage` persistence cleanly after the hackathon.
 *
 * SECURITY PROPERTIES & CLIENT-SIDE LIMITATION:
 * - Stores salted PBKDF2-SHA256 hashes of security answers (never plaintext).
 * - Requires active verified session token (matched by SHA-256 digest) to read/modify a profile,
 *   isolating conversations, notes, and settings per Farmer ID.
 * - Enforces per-ID rate limiting (max 5 failed attempts -> 2-minute lockout) with generic errors.
 * - HONEST LIMITATION: Stored in browser `localStorage`; not equivalent to server-side authentication.
 */

import {
  clearFailedAttempts,
  generateSessionTokenHex,
  getLockoutStatus,
  hashSecurityAnswer,
  isValidSecurityAnswer,
  isValidSecurityQuestionId,
  LOCKOUT_DURATION_MS,
  MAX_AUTH_ATTEMPTS,
  recordFailedAttempt,
  sanitizeFarmerProfile,
  verifyHashedSecurityAnswer,
} from './farmerSecurity.js';

const FARMERS_CACHE_KEY = 'rythu_mitra_farmers_cache_v1';
const ACTIVE_FARMER_ID_KEY = 'rythu_mitra_active_id_v1';
const SESSION_STORAGE_KEY = 'rythu_mitra_auth_session_v1';

// Single active verified session in memory (`{ farmerId, sessionToken }`) so only one farmer is unlocked at a time
let activeMemorySession = null;

function readFarmersCache() {
  try {
    const raw = localStorage.getItem(FARMERS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeFarmersCache(farmersMap) {
  try {
    localStorage.setItem(FARMERS_CACHE_KEY, JSON.stringify(farmersMap));
  } catch {
    // Ignore browser cache quota errors
  }
}

function createAuthError(code, message, meta = {}) {
  const err = new Error(message);
  err.code = code;
  Object.assign(err, meta);
  return err;
}

async function digestTokenHex(token) {
  const subtle = globalThis?.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API is unavailable.');
  }
  const bytes = new TextEncoder().encode(String(token || ''));
  const digest = await subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

function persistTabSession(farmerId, sessionToken) {
  activeMemorySession = { farmerId, sessionToken };
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ farmerId, sessionToken })
      );
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function getSavedSessionToken(farmerId) {
  const cleanId = (farmerId || '').trim();
  if (!cleanId) return '';

  if (activeMemorySession?.farmerId === cleanId) {
    return activeMemorySession.sessionToken || '';
  }

  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.farmerId === cleanId && typeof parsed?.sessionToken === 'string') {
          activeMemorySession = {
            farmerId: cleanId,
            sessionToken: parsed.sessionToken,
          };
          return parsed.sessionToken;
        }
      }
    }
  } catch {
    // Ignore parse/storage errors
  }
  return '';
}

function clearTabSession(farmerId = '') {
  if (!farmerId || activeMemorySession?.farmerId === farmerId) {
    activeMemorySession = null;
  }
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function isValidFarmerId(id) {
  return typeof id === 'string' && /^\d{5,6}$/.test(id.trim());
}

function generateUniqueFarmerId(existingFarmers) {
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const useSixDigits = attempt % 2 === 1;
    const min = useSixDigits ? 100000 : 10000;
    const max = useSixDigits ? 999999 : 99999;
    const candidate = String(Math.floor(min + Math.random() * (max - min + 1)));
    if (!existingFarmers[candidate]) {
      return candidate;
    }
  }
  throw new Error('Could not generate a unique Farmer ID.');
}

export function getSavedFarmerId() {
  try {
    const id = localStorage.getItem(ACTIVE_FARMER_ID_KEY);
    return id && /^\d{5,6}$/.test(id) ? id : '';
  } catch {
    return '';
  }
}

export function setSavedFarmerId(id) {
  try {
    if (id && /^\d{5,6}$/.test(id)) {
      localStorage.setItem(ACTIVE_FARMER_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_FARMER_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function assertAuthorizedAccess(record, farmerId, explicitToken) {
  const token = explicitToken ?? getSavedSessionToken(farmerId);
  if (!token || !record?.activeSessionDigest) {
    throw createAuthError(
      'UNAUTHORIZED',
      'Verification required before opening this farmer account.'
    );
  }
  const candidateDigest = await digestTokenHex(token);
  if (candidateDigest !== record.activeSessionDigest) {
    throw createAuthError(
      'UNAUTHORIZED',
      'Unauthorized access to another farmer account.'
    );
  }
}

/**
 * Registers a new farmer in localStorage with a unique 5-6 digit ID and a
 * salted PBKDF2-SHA256 hash of their chosen security question & answer.
 */
export async function registerFarmer({
  customId = '',
  securityQuestionId = '',
  securityAnswer = '',
  languageId = 'en',
} = {}) {
  if (!isValidSecurityQuestionId(securityQuestionId)) {
    throw createAuthError(
      'MISSING_SECURITY_QUESTION',
      'Please choose a security question.'
    );
  }
  if (!isValidSecurityAnswer(securityAnswer)) {
    throw createAuthError(
      'INVALID_SECURITY_ANSWER',
      'Please enter a security answer with at least 2 characters.'
    );
  }

  const farmersMap = readFarmersCache();
  const requestedId = typeof customId === 'string' ? customId.trim() : '';

  let farmerId = '';
  let reassignedFrom = null;

  if (requestedId) {
    if (!isValidFarmerId(requestedId)) {
      throw createAuthError(
        'INVALID_ID',
        'Please enter a valid 5 or 6 digit Farmer ID.'
      );
    }

    if (farmersMap[requestedId]) {
      farmerId = generateUniqueFarmerId(farmersMap);
      reassignedFrom = requestedId;
    } else {
      farmerId = requestedId;
    }
  } else {
    farmerId = generateUniqueFarmerId(farmersMap);
  }

  const securityHash = await hashSecurityAnswer(securityAnswer);
  const sessionToken = generateSessionTokenHex();
  const activeSessionDigest = await digestTokenHex(sessionToken);

  const now = new Date().toISOString();
  const newFarmer = {
    id: farmerId,
    languageId,
    stateId: '',
    stateLabel: '',
    slangId: '',
    slangLabel: '',
    history: [],
    notes: [],
    security: {
      questionId: securityQuestionId,
      saltHex: securityHash.saltHex,
      hashHex: securityHash.hashHex,
      algorithm: securityHash.algorithm,
      iterations: securityHash.iterations,
    },
    activeSessionDigest,
    createdAt: now,
    updatedAt: now,
  };

  farmersMap[farmerId] = newFarmer;
  writeFarmersCache(farmersMap);
  persistTabSession(farmerId, sessionToken);

  return {
    farmer: sanitizeFarmerProfile(newFarmer),
    sessionToken,
    reassignedFrom,
  };
}

/**
 * Verifies Farmer ID + security question + personal answer before granting access.
 * Uses uniform generic error messages on failure so callers cannot enumerate valid IDs or questions,
 * and enforces lockout throttling after repeated wrong attempts.
 */
export async function authenticateFarmer({
  farmerId = '',
  securityQuestionId = '',
  securityAnswer = '',
} = {}) {
  const cleanId = (farmerId || '').trim();
  if (!isValidFarmerId(cleanId)) {
    throw createAuthError(
      'INVALID_ID',
      'Please enter a valid 5 or 6 digit Farmer ID.'
    );
  }
  if (!isValidSecurityQuestionId(securityQuestionId)) {
    throw createAuthError(
      'MISSING_SECURITY_QUESTION',
      'Please choose your security question.'
    );
  }
  if (!isValidSecurityAnswer(securityAnswer)) {
    throw createAuthError(
      'AUTH_FAILED',
      'Verification failed. Please check your Farmer ID, security question, and answer.'
    );
  }

  const lockout = getLockoutStatus(cleanId);
  if (lockout.locked) {
    throw createAuthError(
      'LOCKED_OUT',
      'Too many incorrect attempts. Please wait a couple of minutes before trying again.',
      {
        remainingSeconds: Math.max(1, Math.ceil(lockout.remainingMs / 1000)),
        maxAttempts: MAX_AUTH_ATTEMPTS,
        lockoutDurationMs: LOCKOUT_DURATION_MS,
      }
    );
  }

  const farmersMap = readFarmersCache();
  const record = farmersMap[cleanId];

  // Uniform check: do not leak whether ID exists vs whether question/answer mismatched
  const questionMatches = record?.security?.questionId === securityQuestionId;
  const answerMatches = questionMatches
    ? await verifyHashedSecurityAnswer(securityAnswer, record.security)
    : false;

  if (!record || !questionMatches || !answerMatches) {
    const attemptResult = recordFailedAttempt(cleanId);
    if (attemptResult.locked) {
      throw createAuthError(
        'LOCKED_OUT',
        'Too many incorrect attempts. Please wait a couple of minutes before trying again.',
        {
          remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
          maxAttempts: MAX_AUTH_ATTEMPTS,
        }
      );
    }

    throw createAuthError(
      'AUTH_FAILED',
      'Verification failed. Please check your Farmer ID, security question, and answer.',
      { remainingAttempts: attemptResult.remainingAttempts }
    );
  }

  clearFailedAttempts(cleanId);

  const sessionToken = generateSessionTokenHex();
  const activeSessionDigest = await digestTokenHex(sessionToken);
  farmersMap[cleanId] = {
    ...record,
    activeSessionDigest,
  };
  writeFarmersCache(farmersMap);
  persistTabSession(cleanId, sessionToken);

  return {
    farmer: sanitizeFarmerProfile(farmersMap[cleanId]),
    sessionToken,
  };
}

/**
 * Loads an authenticated farmer profile (history, notes, preferences) only when
 * the caller holds the verified session token for that exact Farmer ID.
 */
export async function fetchFarmerById(farmerId, { sessionToken } = {}) {
  const cleanId = (farmerId || '').trim();
  const farmersMap = readFarmersCache();
  const found = farmersMap[cleanId];
  if (!found) {
    throw createAuthError(
      'UNAUTHORIZED',
      'Verification required before opening this farmer account.'
    );
  }

  await assertAuthorizedAccess(found, cleanId, sessionToken);
  return sanitizeFarmerProfile(found);
}

/**
 * Updates a farmer profile strictly after checking active session authorization.
 */
export async function updateFarmerProfile(
  farmerId,
  updates,
  { sessionToken } = {}
) {
  const cleanId = (farmerId || '').trim();
  const farmersMap = readFarmersCache();
  const existing = farmersMap[cleanId];
  if (!existing) {
    throw createAuthError('NOT_FOUND', 'Farmer ID not found.');
  }

  await assertAuthorizedAccess(existing, cleanId, sessionToken);

  const updated = {
    ...existing,
    ...(typeof updates.languageId === 'string'
      ? { languageId: updates.languageId }
      : {}),
    ...(typeof updates.stateId === 'string' ? { stateId: updates.stateId } : {}),
    ...(typeof updates.stateLabel === 'string'
      ? { stateLabel: updates.stateLabel }
      : {}),
    ...(typeof updates.slangId === 'string' ? { slangId: updates.slangId } : {}),
    ...(typeof updates.slangLabel === 'string'
      ? { slangLabel: updates.slangLabel }
      : {}),
    ...(Array.isArray(updates.history)
      ? { history: updates.history.slice(0, 60) }
      : {}),
    ...(Array.isArray(updates.notes)
      ? { notes: updates.notes.slice(0, 120) }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  farmersMap[cleanId] = updated;
  writeFarmersCache(farmersMap);
  return sanitizeFarmerProfile(updated);
}

/**
 * Ends the active session for a farmer on logout / switching accounts.
 */
export async function logoutFarmerSession(farmerId) {
  const cleanId = (farmerId || '').trim();
  clearTabSession(cleanId);
  if (!cleanId) return;

  const farmersMap = readFarmersCache();
  if (farmersMap[cleanId]) {
    const { activeSessionDigest: _removed, ...rest } = farmersMap[cleanId];
    farmersMap[cleanId] = rest;
    writeFarmersCache(farmersMap);
  }
}

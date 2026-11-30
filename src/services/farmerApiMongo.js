/**
 * MongoDB-backed Farmer Authentication API Client for Rythu Mitra.
 *
 * These functions call the production server's /api/auth/* and /api/farmer/*
 * endpoints, which are backed by MongoDB.  When MongoDB is not configured on
 * the server the endpoints return 503 { code: 'MONGODB_UNAVAILABLE' }; callers
 * must handle that code and fall back to the localStorage API in farmerApi.js.
 *
 * Session tokens are stored in sessionStorage (tab-scoped, cleared on close).
 * The active rythuId is stored in localStorage so the UI can pre-fill it.
 */

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const API_BASE = '/api';
const MONGO_SESSION_KEY = 'rythu_mitra_mongo_session_v1';

/** Returns the base URL for the current page (works in Vite dev & production). */
function apiUrl(path) {
  return `${API_BASE}${path}`;
}

/** Saves { rythuId, sessionToken } to sessionStorage. */
function persistMongoSession(rythuId, sessionToken) {
  try {
    sessionStorage.setItem(
      MONGO_SESSION_KEY,
      JSON.stringify({ rythuId, sessionToken })
    );
  } catch {
    // sessionStorage unavailable — degrade silently
  }
}

/** Reads saved session. Returns { rythuId, sessionToken } or null. */
export function getMongoSession() {
  try {
    const raw = sessionStorage.getItem(MONGO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.rythuId === 'string' &&
      typeof parsed.sessionToken === 'string'
    ) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

/** Removes saved session from sessionStorage. */
export function clearMongoSession() {
  try {
    sessionStorage.removeItem(MONGO_SESSION_KEY);
  } catch {
    // ignore
  }
}

/** Returns the Bearer token for the current session, or ''. */
function getBearerToken() {
  return getMongoSession()?.sessionToken || '';
}

/**
 * Generic JSON fetch wrapper.
 * Throws an error with { code, message, status } on non-2xx responses.
 * On network failure throws { code: 'NETWORK_ERROR', message }.
 */
async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error(networkErr.message || 'Network error');
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const err = new Error(data?.error || `HTTP ${response.status}`);
    err.code = data?.code || `HTTP_${response.status}`;
    err.status = response.status;
    err.remainingSeconds = data?.remainingSeconds;
    err.remainingAttempts = data?.remainingAttempts;
    throw err;
  }

  return data;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Registers a new farmer in MongoDB.
 *
 * @param {object} opts
 * @param {string} [opts.customId]              — Optional 5–6 digit Farmer ID
 * @param {string} opts.securityQuestion        — Full question text in original language
 * @param {string} [opts.securityQuestionKey]   — Internal key ('village', etc.)
 * @param {string} [opts.securityQuestionLanguage] — Language the question is in
 * @param {string} opts.securityAnswer          — Farmer's answer (any script)
 * @param {string} [opts.languageId]            — 'en'|'te'|'ta'|'kn'|'ml'
 * @param {string} [opts.farmerName]            — Optional farmer name
 * @param {object} [opts.region]                — { stateId, stateLabel, slangId, slangLabel }
 * @returns {{ rythuId, sessionToken, farmer, reassignedFrom }}
 * @throws { code: 'MONGODB_UNAVAILABLE' } when server DB is not configured
 */
export async function registerFarmerMongo({
  customId = '',
  securityQuestion,
  securityQuestionKey = '',
  securityQuestionLanguage = '',
  securityAnswer,
  languageId = 'en',
  farmerName = '',
  region = {},
} = {}) {
  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: {
      customId,
      securityQuestion,
      securityQuestionKey,
      securityQuestionLanguage,
      securityAnswer,
      languageId,
      farmerName,
      region,
    },
  });
  persistMongoSession(data.rythuId, data.sessionToken);
  return data; // { rythuId, sessionToken, farmer, reassignedFrom }
}

/**
 * Fetches the security question stored for a given Rythu ID.
 * Does NOT confirm whether the ID exists (generic 404 on unknown IDs).
 *
 * @param {string} rythuId
 * @returns {{ rythuId, securityQuestion, securityQuestionKey, securityQuestionLanguage, languageId }}
 * @throws { code: 'NOT_FOUND' } when ID is not in MongoDB
 * @throws { code: 'MONGODB_UNAVAILABLE' } when server DB is not configured
 */
export async function getSecurityQuestionFromServer(rythuId) {
  return apiFetch('/auth/question', {
    method: 'POST',
    body: { rythuId: (rythuId || '').trim() },
  });
}

/**
 * Authenticates a farmer against MongoDB.
 *
 * @param {object} opts
 * @param {string} opts.rythuId
 * @param {string} opts.securityAnswer
 * @returns {{ sessionToken, farmer }}
 * @throws { code: 'AUTH_FAILED' } on wrong answer
 * @throws { code: 'LOCKED_OUT', remainingSeconds } after too many attempts
 * @throws { code: 'MONGODB_UNAVAILABLE' }
 */
export async function authenticateFarmerMongo({ rythuId, securityAnswer } = {}) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: {
      rythuId: (rythuId || '').trim(),
      securityAnswer,
    },
  });
  persistMongoSession(data.farmer.rythuId, data.sessionToken);
  return data; // { sessionToken, farmer }
}

/**
 * Logs out the active MongoDB session.
 * Safe to call even when MongoDB is unavailable — just clears local session.
 */
export async function logoutFarmerMongo() {
  const token = getBearerToken();
  clearMongoSession();
  if (!token) return;
  try {
    await apiFetch('/auth/logout', { method: 'POST', token });
  } catch {
    // Best-effort — local session is already cleared
  }
}

/**
 * Fetches the authenticated farmer profile from MongoDB.
 * Requires an active session token from authenticateFarmerMongo / registerFarmerMongo.
 *
 * @returns {{ farmer }}
 * @throws { code: 'UNAUTHORIZED' } when no valid session
 */
export async function fetchFarmerProfileMongo() {
  const token = getBearerToken();
  return apiFetch('/farmer/profile', { method: 'GET', token });
}

/**
 * Updates mutable farmer fields in MongoDB.
 *
 * @param {object} updates — { history, notes, region, languageId, farmerName }
 * @returns {{ farmer }}
 */
export async function updateFarmerProfileMongo(updates) {
  const token = getBearerToken();
  return apiFetch('/farmer/profile', { method: 'PUT', token, body: updates });
}

/**
 * Checks whether the backend MongoDB auth endpoints are reachable and configured.
 * Returns true if the server responds with a MongoDB-backed status;
 * returns false on 503 MONGODB_UNAVAILABLE or network error.
 */
export async function isMongoAuthAvailable() {
  try {
    // A quick OPTIONS-style probe: POST /api/auth/question with an obviously invalid ID.
    // If 503 → MongoDB unavailable; if 400/404 → MongoDB is available (bad ID rejected properly).
    await apiFetch('/auth/question', {
      method: 'POST',
      body: { rythuId: '00000' },
    });
    return true;
  } catch (err) {
    if (err.code === 'MONGODB_UNAVAILABLE') return false;
    if (err.code === 'NETWORK_ERROR') return false;
    // 400 (invalid ID) or 404 (not found) means server is running and DB is configured
    if (err.status === 400 || err.status === 404) return true;
    return false;
  }
}

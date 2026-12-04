/**
 * Supabase PostgreSQL Farmer Authentication API Client for Rythu Mitra.
 *
 * Calls the server /api/auth/* and /api/farmer/* endpoints backed by Supabase PostgreSQL.
 * If the database is not configured, endpoints return HTTP 503 DATABASE_UNAVAILABLE.
 *
 * Session tokens are stored in sessionStorage (tab-scoped, cleared on tab close).
 * The active rythuId is stored in localStorage so the UI can pre-fill it.
 */

const API_BASE = '/api';
const DB_SESSION_KEY = 'rythu_mitra_db_session_v1';
const LEGACY_SESSION_KEY = 'rythu_mitra_mongo_session_v1';

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export function persistDbSession(rythuId, sessionToken) {
  try {
    const payload = JSON.stringify({ rythuId, sessionToken });
    sessionStorage.setItem(DB_SESSION_KEY, payload);
    sessionStorage.setItem(LEGACY_SESSION_KEY, payload);
  } catch {
    // sessionStorage unavailable
  }
}

export function getDbSession() {
  try {
    const raw = sessionStorage.getItem(DB_SESSION_KEY) || sessionStorage.getItem(LEGACY_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.rythuId === 'string' && typeof parsed.sessionToken === 'string') {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function clearDbSession() {
  try {
    sessionStorage.removeItem(DB_SESSION_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // ignore
  }
}

function getBearerToken() {
  return getDbSession()?.sessionToken || '';
}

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
    err.fallbackCode = data?.fallbackCode;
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

export async function registerFarmerDb({
  customId = '',
  pin = '',
  confirmPin = '',
  reenteredPin = '',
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
      pin,
      confirmPin,
      reenteredPin,
      securityQuestion,
      securityQuestionKey,
      securityQuestionLanguage,
      securityAnswer,
      languageId,
      farmerName,
      region,
    },
  });
  // Signup does NOT create a logged-in session; farmer must log in afterwards.
  clearDbSession();
  return data;
}

export async function getSecurityQuestionFromServer(rythuId) {
  return apiFetch('/auth/question', {
    method: 'POST',
    body: { rythuId: (rythuId || '').trim() },
  });
}

export async function authenticateFarmerDb({
  rythuId,
  pin = '',
  securityQuestionKey = '',
  securityAnswer = '',
} = {}) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: {
      rythuId: (rythuId || '').trim(),
      pin: typeof pin === 'string' ? pin.trim() : '',
      securityQuestionKey: typeof securityQuestionKey === 'string' ? securityQuestionKey.trim() : '',
      securityAnswer,
    },
  });
  persistDbSession(data.farmer.rythuId, data.sessionToken);
  return data;
}

export async function setupFarmerPinDb({ pin, confirmPin, reenteredPin } = {}) {
  const token = getBearerToken();
  return apiFetch('/auth/setup-pin', {
    method: 'POST',
    token,
    body: { pin, confirmPin, reenteredPin },
  });
}

export async function resetFarmerPinDb({
  rythuId,
  securityQuestionKey = '',
  securityAnswer,
  pin,
  confirmPin,
  reenteredPin,
} = {}) {
  return apiFetch('/auth/reset-pin', {
    method: 'POST',
    body: {
      rythuId: (rythuId || '').trim(),
      securityQuestionKey: typeof securityQuestionKey === 'string' ? securityQuestionKey.trim() : '',
      securityAnswer,
      pin,
      confirmPin,
      reenteredPin,
    },
  });
}

export async function logoutFarmerDb() {
  const token = getBearerToken();
  clearDbSession();
  if (!token) return;
  try {
    await apiFetch('/auth/logout', { method: 'POST', token });
  } catch {
    // Best-effort
  }
}

export async function fetchFarmerProfileDb() {
  const token = getBearerToken();
  return apiFetch('/farmer/profile', { method: 'GET', token });
}

export async function updateFarmerProfileDb(updates) {
  const token = getBearerToken();
  return apiFetch('/farmer/profile', { method: 'PUT', token, body: updates });
}

export async function isDbAuthAvailable() {
  try {
    await apiFetch('/auth/question', {
      method: 'POST',
      body: { rythuId: '00000' },
    });
    return true;
  } catch (err) {
    if (err.code === 'DATABASE_UNAVAILABLE' || err.code === 'MONGODB_UNAVAILABLE' || err.code === 'NETWORK_ERROR') {
      return false;
    }
    if (err.status === 400 || err.status === 404) return true;
    return false;
  }
}

// ---------------------------------------------------------------------------
// Compatibility aliases for existing references
// ---------------------------------------------------------------------------
export const getMongoSession = getDbSession;
export const clearMongoSession = clearDbSession;
export const registerFarmerMongo = registerFarmerDb;
export const authenticateFarmerMongo = authenticateFarmerDb;
export const logoutFarmerMongo = logoutFarmerDb;
export const fetchFarmerProfileMongo = fetchFarmerProfileDb;
export const updateFarmerProfileMongo = updateFarmerProfileDb;
export const isMongoAuthAvailable = isDbAuthAvailable;

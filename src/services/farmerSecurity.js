/**
 * Client-Side Farmer Verification & Cryptographic Security Utilities.
 *
 * SECURITY SCOPE & HONEST LIMITATIONS:
 * - Hashes security answers with salted PBKDF2-SHA256 (100,000 iterations) via Web Crypto API
 *   so answers are never stored or logged in plaintext.
 * - Normalizes answers consistently (Unicode NFKC, trim, collapsed whitespace, lowercase).
 * - Tracks repeated failed verification attempts per Farmer ID with temporary lockout.
 * - Uses generic error messages to avoid leaking whether a Farmer ID exists or which field failed.
 *
 * IMPORTANT LIMITATION:
 * Because Rythu Mitra currently runs on browser `localStorage` without a dedicated backend server,
 * these checks protect casual shared-device access cleanly but CANNOT prevent someone with direct
 * DevTools/localStorage access from inspecting or tampering with local browser data.
 * True server-enforced authentication requires a backend API + database (planned post-hackathon).
 */

export const MAX_AUTH_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 2 * 60 * 1000; // 2 minutes
const PBKDF2_ITERATIONS = 100000;
const AUTH_ATTEMPTS_KEY = 'rythu_mitra_auth_attempts_v1';

export const SECURITY_QUESTIONS = [
  { id: 'village' },
  { id: 'first_crop' },
  { id: 'mother_name' },
  { id: 'school' },
];

export function isValidSecurityQuestionId(questionId) {
  return SECURITY_QUESTIONS.some((q) => q.id === questionId);
}

/**
 * Consistent normalization across registration and login.
 * Preserves whatever language/script the farmer typed (Telugu, English, Tamil, Kannada, Malayalam, etc.)
 * without translating to the app display language, while removing invisible zero-width chars.
 */
export function normalizeSecurityAnswer(rawAnswer) {
  if (typeof rawAnswer !== 'string') return '';
  return rawAnswer
    .replace(/[\u200B\uFEFF]/g, '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function isValidSecurityAnswer(rawAnswer) {
  return normalizeSecurityAnswer(rawAnswer).length >= 2;
}

export function isValidPin(rawPin) {
  return typeof rawPin === 'string' && /^\d{4}$/.test(rawPin.trim());
}

function getCryptoApi() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto;
  }
  throw new Error('Web Crypto API is unavailable in this environment.');
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = (hex || '').trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateSaltHex(byteLength = 16) {
  const cryptoApi = getCryptoApi();
  const salt = new Uint8Array(byteLength);
  cryptoApi.getRandomValues(salt);
  return bytesToHex(salt);
}

export function generateSessionTokenHex() {
  return generateSaltHex(24);
}

/**
 * Derives a 256-bit PBKDF2-SHA256 hash of a normalized security answer using a per-farmer salt.
 */
export async function hashSecurityAnswer(
  rawAnswer,
  saltHex = generateSaltHex(16),
  iterations = PBKDF2_ITERATIONS
) {
  const normalized = normalizeSecurityAnswer(rawAnswer);
  if (!normalized || normalized.length < 2) {
    throw new Error('Security answer must be at least 2 characters.');
  }

  const cryptoApi = getCryptoApi();
  const encoder = new TextEncoder();
  const keyMaterial = await cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(normalized),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await cryptoApi.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    algorithm: 'PBKDF2-SHA256',
    iterations,
    saltHex,
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
  };
}

/**
 * Constant-time hex comparison to avoid timing leaks on string equality checks.
 */
function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyHashedSecurityAnswer(rawAnswer, storedSecurity) {
  if (
    !storedSecurity ||
    !storedSecurity.saltHex ||
    !storedSecurity.hashHex ||
    !storedSecurity.iterations
  ) {
    return false;
  }
  const normalized = normalizeSecurityAnswer(rawAnswer);
  if (!normalized) return false;

  const candidate = await hashSecurityAnswer(
    normalized,
    storedSecurity.saltHex,
    storedSecurity.iterations
  );
  return timingSafeEqualHex(candidate.hashHex, storedSecurity.hashHex);
}

function readAttemptTracker() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(AUTH_ATTEMPTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAttemptTracker(map) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(AUTH_ATTEMPTS_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getLockoutStatus(farmerId, now = Date.now()) {
  const cleanId = (farmerId || '').trim();
  if (!cleanId) return { locked: false, remainingMs: 0, attempts: 0 };

  const map = readAttemptTracker();
  const entry = map[cleanId];
  if (!entry) return { locked: false, remainingMs: 0, attempts: 0 };

  if (entry.lockedUntil && entry.lockedUntil > now) {
    return {
      locked: true,
      remainingMs: entry.lockedUntil - now,
      attempts: entry.attempts || MAX_AUTH_ATTEMPTS,
    };
  }

  if (entry.lockedUntil && entry.lockedUntil <= now) {
    delete map[cleanId];
    writeAttemptTracker(map);
    return { locked: false, remainingMs: 0, attempts: 0 };
  }

  return {
    locked: false,
    remainingMs: 0,
    attempts: entry.attempts || 0,
  };
}

export function recordFailedAttempt(farmerId, now = Date.now()) {
  const cleanId = (farmerId || '').trim();
  if (!cleanId) return { locked: false, remainingAttempts: MAX_AUTH_ATTEMPTS };

  const map = readAttemptTracker();
  const current = map[cleanId] || { attempts: 0, lockedUntil: 0 };
  const nextAttempts = (current.attempts || 0) + 1;

  if (nextAttempts >= MAX_AUTH_ATTEMPTS) {
    map[cleanId] = {
      attempts: nextAttempts,
      lockedUntil: now + LOCKOUT_DURATION_MS,
    };
    writeAttemptTracker(map);
    return {
      locked: true,
      remainingAttempts: 0,
      lockedUntil: map[cleanId].lockedUntil,
    };
  }

  map[cleanId] = {
    attempts: nextAttempts,
    lockedUntil: 0,
  };
  writeAttemptTracker(map);
  return {
    locked: false,
    remainingAttempts: MAX_AUTH_ATTEMPTS - nextAttempts,
    lockedUntil: 0,
  };
}

export function clearFailedAttempts(farmerId) {
  const cleanId = (farmerId || '').trim();
  if (!cleanId) return;
  const map = readAttemptTracker();
  if (map[cleanId]) {
    delete map[cleanId];
    writeAttemptTracker(map);
  }
}

/**
 * Strips hashed security credentials before exposing a farmer record to UI state.
 */
export function sanitizeFarmerProfile(record) {
  if (!record || typeof record !== 'object') return null;
  const { security, ...safeProfile } = record;
  return {
    ...safeProfile,
    securityQuestionId: security?.questionId || '',
    hasSecurityQuestion: Boolean(security?.hashHex),
  };
}

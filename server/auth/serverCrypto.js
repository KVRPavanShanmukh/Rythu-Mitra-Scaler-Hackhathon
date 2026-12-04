/**
 * Server-side cryptographic utilities for Farmer authentication.
 *
 * Uses Node.js built-in `node:crypto` (PBKDF2-SHA256, 100,000 iterations)
 * so no native add-on is required. This mirrors the client-side farmerSecurity.js
 * normalisation exactly so registration and login produce identical hashes.
 *
 * Key design decisions:
 * - Unicode NFKC normalisation + lowercase + collapsed whitespace — identical to browser.
 * - Constant-time comparison via `crypto.timingSafeEqual`.
 * - Never returns or logs plaintext answers.
 */

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  pbkdf2 as _pbkdf2,
  timingSafeEqual as _timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const pbkdf2 = promisify(_pbkdf2);

export const PBKDF2_ITERATIONS = 100_000;
export const SALT_BYTES = 16;
export const KEY_LENGTH = 32; // 256 bits
export const ALGORITHM = 'PBKDF2-SHA256';
export const PIN_LENGTH = 4;
export const PIN_CIPHER_ALGORITHM = 'AES-256-GCM';

export const MAX_AUTH_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 2 * 60 * 1000; // 2 minutes

/**
 * Normalises a security answer consistently with the browser-side implementation.
 * Preserves the farmer's original script (Telugu, Tamil, etc.) while stripping
 * invisible characters and collapsing whitespace.
 */
export function normalizeSecurityAnswer(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u200B\uFEFF]/g, '') // remove zero-width / BOM chars
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function isValidSecurityAnswer(raw) {
  return normalizeSecurityAnswer(raw).length >= 2;
}

/**
 * Derives a PBKDF2-SHA256 hash. Accepts an optional pre-existing saltHex for
 * verification; generates a fresh 16-byte salt when omitted (registration).
 */
export async function hashSecurityAnswer(rawAnswer, saltHex = null) {
  const normalized = normalizeSecurityAnswer(rawAnswer);
  if (!normalized || normalized.length < 2) {
    throw new Error('Security answer must be at least 2 characters.');
  }

  const saltBuf = saltHex
    ? Buffer.from(saltHex, 'hex')
    : randomBytes(SALT_BYTES);

  const derived = await pbkdf2(
    normalized,
    saltBuf,
    PBKDF2_ITERATIONS,
    KEY_LENGTH,
    'sha256'
  );

  return {
    algorithm: ALGORITHM,
    saltHex: saltBuf.toString('hex'),
    hashHex: derived.toString('hex'),
    iterations: PBKDF2_ITERATIONS,
  };
}

/**
 * Constant-time verification of a raw answer against a stored hash object.
 */
export async function verifySecurityAnswer(rawAnswer, storedHash) {
  if (
    !storedHash ||
    !storedHash.saltHex ||
    !storedHash.hashHex ||
    !storedHash.iterations
  ) {
    return false;
  }

  const normalized = normalizeSecurityAnswer(rawAnswer);
  if (!normalized) return false;

  const candidate = await hashSecurityAnswer(normalized, storedHash.saltHex);

  const a = Buffer.from(candidate.hashHex, 'hex');
  const b = Buffer.from(storedHash.hashHex, 'hex');
  if (a.length !== b.length) return false;

  return _timingSafeEqual(a, b);
}

/**
 * Validates that a PIN is strictly a 4-digit string (preserving leading zeros).
 */
export function isValidPin(rawPin) {
  return typeof rawPin === 'string' && /^\d{4}$/.test(rawPin.trim());
}

/**
 * Derives a 256-bit AES-GCM encryption key for encrypting hashed PIN records at rest.
 */
function derivePinEncryptionKey(env = process.env) {
  const baseSecret =
    (env.PIN_ENCRYPTION_SECRET || '').trim() ||
    (env.SESSION_SECRET || '').trim() ||
    (env.SUPABASE_SERVICE_ROLE_KEY || '').trim() ||
    (env.DATABASE_URL || '').trim() ||
    'rythu-mitra-default-pin-cipher-v1';

  return createHash('sha256')
    .update(`rythu-mitra:pin-cipher:v1:${baseSecret}`)
    .digest();
}

/**
 * Derives a PBKDF2-SHA256 hash of a 4-digit PIN with a 16-byte random salt.
 */
export async function hashPin(rawPin, saltHex = null, iterations = PBKDF2_ITERATIONS) {
  if (!isValidPin(rawPin)) {
    throw new Error('PIN must be exactly 4 digits.');
  }
  const cleanPin = rawPin.trim();
  const saltBuf = saltHex
    ? Buffer.from(saltHex, 'hex')
    : randomBytes(SALT_BYTES);

  const derived = await pbkdf2(
    cleanPin,
    saltBuf,
    iterations,
    KEY_LENGTH,
    'sha256'
  );

  return {
    algorithm: ALGORITHM,
    saltHex: saltBuf.toString('hex'),
    hashHex: derived.toString('hex'),
    iterations,
  };
}

/**
 * Encrypts a hashed PIN object with AES-256-GCM so stored PIN credentials are
 * both salted/hashed (PBKDF2-SHA256) and authenticated-encrypted at rest.
 */
export function encryptPinHash(pinHashObj, env = process.env) {
  const key = derivePinEncryptionKey(env);
  const iv = randomBytes(12);
  const cipher = createCipheriv(PIN_CIPHER_ALGORITHM.toLowerCase(), key, iv);
  const plaintext = JSON.stringify(pinHashObj);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    version: 1,
    cipherAlgorithm: PIN_CIPHER_ALGORITHM,
    hashAlgorithm: ALGORITHM,
    ivHex: iv.toString('hex'),
    authTagHex: authTag.toString('hex'),
    ciphertextHex: encrypted.toString('hex'),
  };
}

/**
 * Decrypts an AES-256-GCM encrypted PIN hash envelope back into its PBKDF2 hash object.
 */
export function decryptPinHash(storedRecord, env = process.env) {
  if (!storedRecord || typeof storedRecord !== 'object') return null;

  // Support unencrypted PBKDF2 hash object if ever present
  if (storedRecord.saltHex && storedRecord.hashHex && storedRecord.iterations) {
    return storedRecord;
  }

  if (
    storedRecord.cipherAlgorithm !== PIN_CIPHER_ALGORITHM ||
    !storedRecord.ivHex ||
    !storedRecord.authTagHex ||
    !storedRecord.ciphertextHex
  ) {
    return null;
  }

  try {
    const key = derivePinEncryptionKey(env);
    const iv = Buffer.from(storedRecord.ivHex, 'hex');
    const authTag = Buffer.from(storedRecord.authTagHex, 'hex');
    const ciphertext = Buffer.from(storedRecord.ciphertextHex, 'hex');

    const decipher = createDecipheriv(PIN_CIPHER_ALGORITHM.toLowerCase(), key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

/**
 * Hashes a 4-digit PIN with salted PBKDF2-SHA256 and encrypts the result with AES-256-GCM.
 */
export async function hashAndEncryptPin(rawPin, env = process.env) {
  const hashed = await hashPin(rawPin);
  return encryptPinHash(hashed, env);
}

/**
 * Constant-time verification of a raw 4-digit PIN against an encrypted + hashed PIN record.
 */
export async function verifyEncryptedPin(rawPin, storedRecord, env = process.env) {
  if (!isValidPin(rawPin)) return false;
  const decrypted = decryptPinHash(storedRecord, env);
  if (!decrypted || !decrypted.saltHex || !decrypted.hashHex || !decrypted.iterations) {
    return false;
  }

  const candidate = await hashPin(rawPin.trim(), decrypted.saltHex, decrypted.iterations);
  const a = Buffer.from(candidate.hashHex, 'hex');
  const b = Buffer.from(decrypted.hashHex, 'hex');
  if (a.length !== b.length) return false;

  return _timingSafeEqual(a, b);
}

/**
 * Generates a cryptographically random session token (hex string, 32 bytes = 64 hex chars).
 */
export function generateSessionToken() {
  return randomBytes(32).toString('hex');
}

/**
 * Extracts a Bearer token from an Authorization header value.
 */
export function extractBearerToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+([A-Fa-f0-9]{64})$/i);
  return match ? match[1] : null;
}

/**
 * Masks an identifier (e.g., Farmer ID) so only the trailing characters remain visible in logs.
 */
export function maskIdentifier(value, visibleTail = 2) {
  const str = String(value || '').trim();
  if (!str) return '';
  if (str.length <= visibleTail) return '*'.repeat(str.length);
  return `${'*'.repeat(str.length - visibleTail)}${str.slice(-visibleTail)}`;
}

/**
 * Redacts the Supabase project reference subdomain when logging connection status.
 */
export function redactSupabaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.endsWith('.supabase.co')) {
      return `${parsed.protocol}//<redacted>.supabase.co`;
    }
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return '<redacted-url>';
  }
}

/**
 * Redacts credentials, tokens, emails, phone numbers, Aadhaar, and PAN patterns from server log strings.
 */
export function redactSensitiveLogText(input) {
  if (!input) return '';
  return String(input)
    .replace(/:\/\/[^@\s]+@/g, '://<credentials>@')
    .replace(/\bBearer\s+[A-Za-z0-9._-]{16,}/gi, 'Bearer <redacted>')
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]+)?\b/g, '<jwt-redacted>')
    .replace(/\b([a-zA-Z0-9._%+-])[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g, '$1***@$2')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '********<aadhaar>')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '<pan-redacted>')
    .replace(/(?<!1800[\s-]?)(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g, '<phone-redacted>');
}

/**
 * Strips internal database primary keys before returning a farmer record in HTTP responses.
 */
export function toPublicFarmerProfile(farmer) {
  if (!farmer || typeof farmer !== 'object') return farmer;
  const { dbId: _internalUuid, ...publicFields } = farmer;
  return publicFields;
}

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

import { randomBytes, pbkdf2 as _pbkdf2, timingSafeEqual as _timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const pbkdf2 = promisify(_pbkdf2);

export const PBKDF2_ITERATIONS = 100_000;
export const SALT_BYTES = 16;
export const KEY_LENGTH = 32; // 256 bits
export const ALGORITHM = 'PBKDF2-SHA256';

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

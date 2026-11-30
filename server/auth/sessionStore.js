/**
 * Session utilities for Rythu Mitra.
 *
 * NOTE: Persistent production sessions are stored in Supabase PostgreSQL
 * (`farmer_sessions` table) using SHA-256 token hashing via `server/db/postgres.js`.
 */

export { extractBearerToken } from './serverCrypto.js';

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map();

export function createSession(rythuId, token) {
  sessions.set(token, {
    rythuId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

export function validateSession(token) {
  if (!token || typeof token !== 'string') return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session.rythuId;
}

export function destroySession(token) {
  if (token) sessions.delete(token);
}

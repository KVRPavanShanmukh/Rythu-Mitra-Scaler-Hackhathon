/**
 * In-memory JWT-less session store for Rythu Mitra.
 *
 * Sessions are stored server-side in a Map (per process), keyed by a random 32-byte
 * hex token issued at login. The token is returned to the frontend and sent as
 * `Authorization: Bearer <token>` on subsequent requests.
 *
 * Trade-offs (appropriate for a hackathon/prototype):
 * - Sessions are cleared on server restart — farmers must log in again.
 * - In a production multi-instance deployment, replace with Redis or MongoDB TTL collections.
 *
 * Session TTL: 24 hours.
 */

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

/** @type {Map<string, { rythuId: string, expiresAt: number }>} */
const sessions = new Map();

/**
 * Creates and stores a new session for the given rythuId.
 * Returns the session token string.
 */
export function createSession(rythuId, token) {
  sessions.set(token, {
    rythuId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

/**
 * Validates a session token and returns the rythuId if valid, or null.
 * Expired sessions are removed.
 */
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

/**
 * Destroys a session on logout.
 */
export function destroySession(token) {
  if (token) sessions.delete(token);
}

/**
 * Extracts a Bearer token from an Authorization header value.
 */
export function extractBearerToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+([A-Fa-f0-9]{64})$/i);
  return match ? match[1] : null;
}

/**
 * Privacy-Preserving In-Memory IP Rate Limiter for Rythu Mitra APIs.
 *
 * - Keys are SHA-256 hashes of client IP + route bucket so raw IP addresses are
 *   never stored or logged.
 * - Bounded map size prevents memory exhaustion under distributed floods.
 */

import { createHash } from 'node:crypto';

const MAX_TRACKED_KEYS = 5000;

export function getClientIpIdentifier(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  let rawIp = '';
  if (typeof forwarded === 'string' && forwarded.trim()) {
    rawIp = forwarded.split(',')[0].trim();
  } else if (Array.isArray(forwarded) && forwarded.length > 0) {
    rawIp = String(forwarded[0] || '').trim();
  } else if (typeof req?.headers?.['x-real-ip'] === 'string') {
    rawIp = req.headers['x-real-ip'].trim();
  } else {
    rawIp = req?.socket?.remoteAddress || req?.connection?.remoteAddress || 'unknown';
  }
  return createHash('sha256').update(`rythu-rl:${rawIp}`).digest('hex').slice(0, 24);
}

export function createRateLimiter({ maxEntries = MAX_TRACKED_KEYS } = {}) {
  const buckets = new Map();

  function pruneExpired(now) {
    if (buckets.size < maxEntries) return;
    for (const [k, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(k);
      }
    }
    while (buckets.size >= maxEntries) {
      const oldestKey = buckets.keys().next().value;
      if (!oldestKey) break;
      buckets.delete(oldestKey);
    }
  }

  return {
    consume(bucketName, req, { limit, windowMs, now = Date.now() }) {
      const key = `${bucketName}:${getClientIpIdentifier(req)}`;
      const existing = buckets.get(key);

      if (!existing || existing.resetAt <= now) {
        pruneExpired(now);
        const fresh = { count: 1, resetAt: now + windowMs };
        buckets.set(key, fresh);
        return {
          allowed: true,
          remaining: Math.max(0, limit - 1),
          retryAfterSeconds: 0,
        };
      }

      if (existing.count >= limit) {
        const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds,
        };
      }

      existing.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, limit - existing.count),
        retryAfterSeconds: 0,
      };
    },
    clear() {
      buckets.clear();
    },
  };
}

export const sharedApiRateLimiter = createRateLimiter();

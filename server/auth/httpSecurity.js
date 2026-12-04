/**
 * Shared HTTP Security Header Helpers (CSP, HSTS, Frame & Content-Type Protections)
 * for Node Production Server and Vercel Serverless Handlers.
 */

export const FRONTEND_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";

export const API_CSP = "default-src 'none'; frame-ancestors 'none'";

export function isHttpsRequest(req) {
  if (!req) return false;
  if (req.socket?.encrypted === true) return true;

  const forwardedProto = req.headers?.['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    const firstProto = forwardedProto.split(',')[0].trim().toLowerCase();
    if (firstProto === 'https') return true;
  }
  return false;
}

export function isLocalhostHostHeader(req) {
  const host = String(req?.headers?.host || '').toLowerCase();
  return (
    host.startsWith('localhost:') ||
    host === 'localhost' ||
    host.startsWith('127.0.0.1:') ||
    host === '127.0.0.1' ||
    host.startsWith('[::1]')
  );
}

export function applySecurityHeaders(req, res, { isApi = false } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', isApi ? API_CSP : FRONTEND_CSP);

  // Never emit HSTS on plain HTTP or localhost development servers
  if (isHttpsRequest(req) && !isLocalhostHostHeader(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

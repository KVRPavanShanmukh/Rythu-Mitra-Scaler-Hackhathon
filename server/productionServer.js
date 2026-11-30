/**
 * Production HTTP Server for Rythu Mitra (Docker & standalone Node.js runtime).
 *
 * Serves:
 * - Static frontend assets and SPA routes from `dist/` (`index.html` fallback on client paths).
 * - `/api/tts` routed directly to the shared `handleTtsRequest` handler (no duplicated TTS logic).
 * - `/healthz` readiness probe for Docker HEALTHCHECK.
 *
 * Starts cleanly without `.env` or private API keys on `0.0.0.0:3000` (configurable via `PORT`).
 */

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleTtsProvidersRequest, handleTtsRequest } from './ttsHandler.js';
import {
  handleRegister,
  handleGetQuestion,
  handleLogin,
  handleLogout,
  handleSetupPin,
  handleResetPin,
  handleGetProfile,
  handleUpdateProfile,
} from './auth/authHandler.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const DEFAULT_DIST_DIR = resolve(__dirname, '..', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

async function resolveSafeAssetPath(distDir, urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent((urlPath || '/').split('?')[0]);
  } catch {
    return null;
  }

  const relativePath = cleanPath.replace(/^\/+/, '');
  const candidate = resolve(distDir, relativePath || 'index.html');

  // Strict directory confinement check against path traversal (`../`)
  const normalizedRoot = distDir.endsWith(sep) ? distDir : `${distDir}${sep}`;
  if (candidate !== distDir && !candidate.startsWith(normalizedRoot)) {
    return null;
  }

  try {
    const info = await stat(candidate);
    if (info.isFile()) {
      return candidate;
    }
  } catch {
    // Fall through to SPA index handling
  }
  return '';
}

export function createProductionServer({ distDir = DEFAULT_DIST_DIR } = {}) {
  const resolvedDist = resolve(distDir);

  return http.createServer(async (req, res) => {
    setSecurityHeaders(res);

    const reqUrl = req.url || '/';
    const pathname = reqUrl.split('?')[0];

    if (pathname === '/healthz') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(
        JSON.stringify({
          status: 'ok',
          service: 'rythu-mitra',
          ttsProvider: process.env.TTS_PROVIDER || 'existing',
        })
      );
      return;
    }

    if (pathname === '/api/tts/providers') {
      await handleTtsProvidersRequest(req, res);
      return;
    }

    if (pathname === '/api/tts') {
      await handleTtsRequest(req, res);
      return;
    }

    // ── Farmer Auth & Profile API ────────────────────────────────────────────
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      await handleRegister(req, res);
      return;
    }
    if (pathname === '/api/auth/question' && req.method === 'POST') {
      await handleGetQuestion(req, res);
      return;
    }
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      await handleLogin(req, res);
      return;
    }
    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      await handleLogout(req, res);
      return;
    }
    if (pathname === '/api/auth/setup-pin' && req.method === 'POST') {
      await handleSetupPin(req, res);
      return;
    }
    if (pathname === '/api/auth/reset-pin' && req.method === 'POST') {
      await handleResetPin(req, res);
      return;
    }
    if (pathname === '/api/farmer/profile') {
      if (req.method === 'GET') {
        await handleGetProfile(req, res);
        return;
      }
      if (req.method === 'PUT') {
        await handleUpdateProfile(req, res);
        return;
      }
    }

    if (pathname.startsWith('/api/')) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API endpoint not found' }));
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    const assetPath = await resolveSafeAssetPath(resolvedDist, pathname);
    if (assetPath === null) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Forbidden');
      return;
    }

    let fileToServe = assetPath;
    let isSpaFallback = false;

    if (!fileToServe) {
      // Do not serve index.html for missing explicit asset files (e.g., `/assets/missing.js`)
      if (pathname.startsWith('/assets/')) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('Not found');
        return;
      }
      fileToServe = join(resolvedDist, 'index.html');
      isSpaFallback = true;
    }

    try {
      const content = await readFile(fileToServe);
      const ext = extname(fileToServe).toLowerCase();
      res.statusCode = 200;
      res.setHeader(
        'Content-Type',
        MIME_TYPES[ext] || 'application/octet-stream'
      );
      if (isSpaFallback || ext === '.html') {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (pathname.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      res.end(content);
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Production build files missing. Run npm run build first.');
    }
  });
}

const isMainModule =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  const server = createProductionServer();

  server.listen(port, host, () => {
    console.log(
      `Rythu Mitra server listening on http://${host}:${port} (TTS: ${
        process.env.TTS_PROVIDER || 'existing'
      })`
    );
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

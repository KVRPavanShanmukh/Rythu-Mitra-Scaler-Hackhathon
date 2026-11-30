/**
 * Shared Multilingual Neural TTS Handler for Production Node Server, Vite Dev/Preview,
 * and Vercel Serverless (`/api/tts` and `/api/tts/providers`).
 *
 * - Routes synthesis cleanly through `server/tts/providerManager.js` supporting:
 *   `existing` (msedge-tts default), `sarvam` (Bulbul v4 Flash + v3 for Malayalam),
 *   `google` (Chirp 3 HD), `auto`, `browser`, and `disabled`.
 * - Never logs secrets, never returns raw stack traces or credentials, and returns
 *   accurate response headers (`X-Rythu-Tts-Provider`, `X-Rythu-Tts-Model`, `X-Rythu-Tts-Voice`,
 *   `X-Rythu-Tts-Latency-Ms`, `X-Rythu-Tts-Fallback`).
 * - Requires zero API keys to start; defaults cleanly to `existing` (`msedge-tts`).
 */

import {
  getProvidersSummary,
  synthesizeWithProviderManager,
} from './tts/providerManager.js';

export async function synthesizeSpeechMp3(text, options = {}, runtimeDeps = {}) {
  return synthesizeWithProviderManager(text, options, runtimeDeps);
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(req.body ? JSON.parse(req.body) : {});
    } catch (err) {
      return Promise.reject(err);
    }
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16384) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function handleTtsProvidersRequest(_req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(getProvidersSummary(process.env)));
}

export async function handleTtsRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'GET') {
    await handleTtsProvidersRequest(req, res);
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!text) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Text is required' }));
      return;
    }

    const result = await synthesizeWithProviderManager(text, {
      languageId: body?.languageId,
      rate: body?.rate,
      pitch: body?.pitch,
      provider: body?.provider || null,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', result.contentType || 'audio/mpeg');
    res.setHeader('Content-Length', result.audioBuffer.length);
    res.setHeader('X-Rythu-Tts-Voice', result.voiceName);
    res.setHeader('X-Rythu-Tts-Lang', result.languageId);
    res.setHeader('X-Rythu-Tts-Locale', result.locale);
    res.setHeader('X-Rythu-Tts-Gender', result.gender);
    res.setHeader('X-Rythu-Tts-Provider', result.providerName);
    res.setHeader('X-Rythu-Tts-Provider-Key', result.providerKey);
    res.setHeader('X-Rythu-Tts-Model', result.model || 'neural');
    res.setHeader('X-Rythu-Tts-Latency-Ms', String(result.latencyMs ?? 0));
    res.setHeader('X-Rythu-Tts-Fallback', result.fallbackActivated ? 'true' : 'false');
    res.setHeader('Cache-Control', 'no-store');
    res.end(result.audioBuffer);
  } catch (err) {
    const isProd = process.env.NODE_ENV === 'production';
    const statusCode =
      Number.isInteger(err?.httpStatus) && err.httpStatus >= 400 && err.httpStatus < 600
        ? err.httpStatus
        : 500;

    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error:
          err?.code === 'PROVIDER_DISABLED'
            ? 'Neural TTS disabled; browser SpeechSynthesis fallback active.'
            : 'Neural TTS synthesis failed',
        code: err?.code || 'SYNTHESIS_FAILED',
        details: isProd
          ? err?.httpStatus === 429
            ? 'TTS rate limit reached; try again shortly or use browser fallback.'
            : err?.httpStatus === 503
              ? 'Selected neural TTS provider is unavailable; browser fallback can be used.'
              : 'Upstream neural TTS unavailable; browser fallback can be used.'
          : err?.message || 'Unknown error',
      })
    );
  }
}

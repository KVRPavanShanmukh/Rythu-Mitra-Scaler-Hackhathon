/**
 * Shared Multilingual Neural TTS Handler for Vite Dev/Preview and Vercel Serverless (`/api/tts`).
 *
 * - Deterministically selects each language's configured primary voice & gender via `lockVoiceConfiguration`.
 * - Passes explicit `voiceLocale` metadata (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`) to `msedge-tts`.
 * - Tightly clamps prosody rate and pitch so voices maintain consistent gender and speaker identity.
 * - Closes Edge WebSocket sessions cleanly in `finally` to prevent connection leaks.
 * - Requires zero secret API keys or paid accounts.
 */

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { normalizeLanguageId } from '../src/services/i18n/languageConfig.js';
import { prepareSpeechText } from '../src/services/tts/speechFormatter.js';
import { lockVoiceConfiguration } from '../src/services/tts/voiceRegistry.js';

const MAX_CACHE_ENTRIES = 120;
const audioCache = new Map();

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clampRate(rawRate) {
  const num = Number(rawRate);
  if (!Number.isFinite(num)) return 0.95;
  return Math.min(1.08, Math.max(0.88, Number(num.toFixed(2))));
}

function sanitizePitch(rawPitch) {
  if (typeof rawPitch !== 'string') return '+0Hz';
  const match = rawPitch.trim().match(/^([+-]?\d{1,2})Hz$/i);
  if (!match) return '+0Hz';
  // Subtle ±4Hz bound prevents unnatural gender distortion or squeaky pitch jumps
  const hz = Math.min(4, Math.max(-4, Number(match[1])));
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

export async function synthesizeSpeechMp3(
  text,
  { languageId = 'en', rate = 0.95, pitch = '+0Hz' } = {}
) {
  const lang = normalizeLanguageId(languageId);
  const locked = lockVoiceConfiguration(lang);
  const voiceName = locked.voiceName;
  const spokenText = prepareSpeechText(text, lang);

  if (!spokenText) {
    throw new Error('Empty speech text');
  }

  const safeRate = clampRate(rate);
  const safePitch = sanitizePitch(pitch);
  const cacheKey = `${lang}|${voiceName}|${safeRate}|${safePitch}|${spokenText}`;

  if (audioCache.has(cacheKey)) {
    return {
      audioBuffer: audioCache.get(cacheKey),
      voiceName,
      languageId: lang,
      locale: locked.locale,
      gender: locked.gender,
      provider: locked.providerName,
      cached: true,
    };
  }

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10000,
    synthesisTimeoutMs: 30000,
  });

  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,
      { voiceLocale: locked.locale }
    );

    const safeText = escapeXml(spokenText.slice(0, 2500));
    const { audioStream } = tts.toStream(safeText, {
      rate: safeRate,
      pitch: safePitch,
    });

    const audioBuffer = await new Promise((resolve, reject) => {
      const chunks = [];
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(Buffer.concat(chunks));
      };
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', finish);
      audioStream.on('close', finish);
      audioStream.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });
    });

    if (audioBuffer.length > 0) {
      if (audioCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = audioCache.keys().next().value;
        audioCache.delete(oldestKey);
      }
      audioCache.set(cacheKey, audioBuffer);
    }

    return {
      audioBuffer,
      voiceName,
      languageId: lang,
      locale: locked.locale,
      gender: locked.gender,
      provider: locked.providerName,
      cached: false,
    };
  } finally {
    tts.close();
  }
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

export async function handleTtsRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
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
    const configuredProvider = (process.env.TTS_PROVIDER || 'msedge-tts')
      .trim()
      .toLowerCase();

    if (configuredProvider === 'browser' || configuredProvider === 'disabled') {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: 'Neural TTS disabled; browser SpeechSynthesis fallback active.',
        })
      );
      return;
    }

    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!text) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Text is required' }));
      return;
    }

    const { audioBuffer, voiceName, languageId, locale, gender, provider } =
      await synthesizeSpeechMp3(text, {
        languageId: body?.languageId,
        rate: body?.rate,
        pitch: body?.pitch,
      });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('X-Rythu-Tts-Voice', voiceName);
    res.setHeader('X-Rythu-Tts-Lang', languageId);
    res.setHeader('X-Rythu-Tts-Locale', locale);
    res.setHeader('X-Rythu-Tts-Gender', gender);
    res.setHeader('X-Rythu-Tts-Provider', provider);
    res.setHeader('Cache-Control', 'no-store');
    res.end(audioBuffer);
  } catch (err) {
    const isProd = process.env.NODE_ENV === 'production';
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Neural TTS synthesis failed',
        details: isProd
          ? 'Upstream neural TTS unavailable; browser fallback can be used.'
          : err?.message || 'Unknown error',
      })
    );
  }
}

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { prepareTeluguSpeechText } from '../src/utils/teluguSpeech.js';

const MAX_CACHE_ENTRIES = 80;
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
  if (!Number.isFinite(num)) return 0.94;
  return Math.min(1.25, Math.max(0.75, Number(num.toFixed(2))));
}

function sanitizePitch(rawPitch) {
  if (typeof rawPitch !== 'string') return '+0Hz';
  const match = rawPitch.trim().match(/^([+-]?\d{1,2})Hz$/i);
  if (!match) return '+0Hz';
  const hz = Math.min(25, Math.max(-25, Number(match[1])));
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

async function synthesizeTeluguMp3(text, { rate = 0.94, pitch = '+0Hz' } = {}) {
  const spokenText = prepareTeluguSpeechText(text);
  if (!spokenText) {
    throw new Error('Empty speech text');
  }

  const safeRate = clampRate(rate);
  const safePitch = sanitizePitch(pitch);
  const cacheKey = `${safeRate}|${safePitch}|${spokenText}`;

  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10000,
    synthesisTimeoutMs: 30000,
  });

  await tts.setMetadata(
    'te-IN-ShrutiNeural',
    OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
  );

  const safeText = escapeXml(spokenText.slice(0, 2500));
  const { audioStream } = tts.toStream(safeText, {
    rate: safeRate,
    pitch: safePitch,
  });

  const buffer = await new Promise((resolve, reject) => {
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

  if (buffer.length > 0) {
    if (audioCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = audioCache.keys().next().value;
      audioCache.delete(oldestKey);
    }
    audioCache.set(cacheKey, buffer);
  }

  return buffer;
}

function readJsonBody(req) {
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

export function teluguTtsPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/tts', async (req, res, next) => {
      if (req.method !== 'POST') {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }
        next();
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

        const audioBuffer = await synthesizeTeluguMp3(text, {
          rate: body?.rate,
          pitch: body?.pitch,
        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', audioBuffer.length);
        res.setHeader('Cache-Control', 'no-store');
        res.end(audioBuffer);
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: 'Telugu TTS synthesis failed',
            details: err?.message || 'Unknown error',
          })
        );
      }
    });
  };

  return {
    name: 'rythu-mitra-telugu-tts',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

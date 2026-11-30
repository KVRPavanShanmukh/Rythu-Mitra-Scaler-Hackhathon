/**
 * Existing Microsoft Neural TTS Adapter (`msedge-tts`).
 *
 * Notice:
 * - Relies on Microsoft Edge's unofficial consumer ReadAloud WebSocket endpoint.
 * - Has NO commercial SLA or guaranteed production availability; kept as the default
 *   zero-key prototype provider with matching-language Web SpeechSynthesis fallback.
 * - Preserves all 5 configured primary voices and gender preferences unchanged.
 */

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { normalizeLanguageId } from '../../../src/services/i18n/languageConfig.js';
import { prepareSpeechText } from '../../../src/services/tts/speechFormatter.js';
import { convertTeluguNumbersForSpeech } from '../../../src/utils/teluguSpeech.js';
import {
  lockVoiceConfiguration,
  TTS_PROVIDER_IDS,
} from '../../../src/services/tts/voiceRegistry.js';

function escapeXml(text) {
  return String(text)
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
  const hz = Math.min(4, Math.max(-4, Number(match[1])));
  return `${hz >= 0 ? '+' : ''}${hz}Hz`;
}

export function resolveExistingEdgeSpec(languageId = 'en', { rate = 0.95, pitch = '+0Hz' } = {}) {
  const lang = normalizeLanguageId(languageId);
  const locked = lockVoiceConfiguration(lang, TTS_PROVIDER_IDS.EXISTING);
  return {
    languageId: lang,
    locale: locked.locale,
    voiceName: locked.voiceName,
    gender: locked.gender,
    providerKey: TTS_PROVIDER_IDS.EXISTING,
    providerName: locked.providerName,
    model: locked.model || 'neural-edge',
    rate: clampRate(rate),
    pitch: sanitizePitch(pitch),
  };
}

export function isExistingEdgeLanguageSupported(languageId) {
  const lang = normalizeLanguageId(languageId);
  return ['en', 'te', 'ta', 'kn', 'ml'].includes(lang);
}

export function getExistingEdgeStatus() {
  return {
    id: TTS_PROVIDER_IDS.EXISTING,
    providerName: 'msedge-tts',
    label: 'Microsoft Edge Consumer Neural TTS (Default — Unofficial, No SLA)',
    configured: true,
    requiresCredentials: false,
    hasUsageCost: false,
    slaGuaranteed: false,
    supportedLanguages: ['en', 'te', 'ta', 'kn', 'ml'],
  };
}

export async function synthesizeWithExistingEdge(
  text,
  { languageId = 'en', rate = 0.95, pitch = '+0Hz' } = {},
  { createEdgeClient = () => new MsEdgeTTS({ connectionTimeoutMs: 10000, synthesisTimeoutMs: 30000 }) } = {}
) {
  const lang = normalizeLanguageId(languageId);
  const locked = lockVoiceConfiguration(lang, TTS_PROVIDER_IDS.EXISTING);
  let spokenText = prepareSpeechText(text, lang);
  if (lang === 'te' && spokenText) {
    // Convert any remaining numeric dosages (e.g. `10 గ్రాములు`) so Edge Telugu TTS never reads ASCII digits in English
    spokenText = convertTeluguNumbersForSpeech(spokenText, { preserveMeasuredDosages: false });
  }

  if (!spokenText) {
    const err = new Error('Empty speech text');
    err.code = 'INVALID_INPUT';
    throw err;
  }

  const safeRate = clampRate(rate);
  const safePitch = sanitizePitch(pitch);
  const tts = createEdgeClient();

  try {
    await tts.setMetadata(
      locked.voiceName,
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

    if (!audioBuffer || audioBuffer.length === 0) {
      const err = new Error('Empty audio stream from Microsoft Neural TTS');
      err.code = 'MALFORMED_RESPONSE';
      throw err;
    }

    return {
      audioBuffer,
      contentType: 'audio/mpeg',
      voiceName: locked.voiceName,
      languageId: lang,
      locale: locked.locale,
      gender: locked.gender,
      providerKey: TTS_PROVIDER_IDS.EXISTING,
      providerName: locked.providerName,
      model: locked.model || 'neural-edge',
    };
  } finally {
    tts.close?.();
  }
}

import { normalizeLanguageId } from '../../../src/services/i18n/languageConfig.js';
import { prepareSpeechText } from '../../../src/services/tts/speechFormatter.js';
import {
  getProviderVoiceSpec,
  TTS_PROVIDER_IDS,
} from '../../../src/services/tts/voiceRegistry.js';

/**
 * Sarvam Bulbul TTS Provider Adapter (Server-Side Only).
 *
 * Verified against official Sarvam AI documentation (`docs.sarvam.ai`):
 * - REST endpoint: `POST https://api.sarvam.ai/text-to-speech` -> JSON `{ request_id, audios: ["<base64>"] }`
 * - HTTP streaming endpoint: `POST https://api.sarvam.ai/text-to-speech/stream` -> raw audio bytes (`audio/mpeg` default)
 * - Auth header: `api-subscription-key`
 * - Model support:
 *   - `bulbul:v4-flash`: supports all 5 locales (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`).
 *     Malayalam (`ml-IN`) works with a valid v4 persona as a cross-language choice, even though
 *     dedicated Malayalam (`_ml_`) personas are not currently in the v4 catalog.
 *   - `bulbul:v3`: remains supported cleanly as an alternative across all 5 languages (`en`, `te`, `ta`, `kn`, `ml`).
 */

const SARVAM_REST_URL = 'https://api.sarvam.ai/text-to-speech';
const SARVAM_STREAM_URL = 'https://api.sarvam.ai/text-to-speech/stream';
const DEFAULT_TIMEOUT_MS = 12000;

const V4_SUPPORTED_LANGS = new Set(['en', 'te', 'ta', 'kn', 'ml']);
const V3_SUPPORTED_LANGS = new Set(['en', 'te', 'ta', 'kn', 'ml']);

// Valid classic v3 speakers documented in docs.sarvam.ai
export const SARVAM_V3_SPEAKERS = new Set([
  'shubh', 'aditya', 'ritu', 'priya', 'neha', 'rahul', 'pooja', 'rohan',
  'simran', 'kavya', 'amit', 'dev', 'ishita', 'shreya', 'ratan', 'varun',
  'manan', 'sumit', 'roopa', 'kabir', 'aayan', 'ashutosh', 'advait',
  'amelia', 'sophia', 'anand', 'tanya', 'tarun', 'sunny', 'mani', 'gokul',
  'vijay', 'shruti', 'suhani', 'mohit', 'kavitha', 'rehan', 'soham', 'rupali',
]);

const V3_DEFAULT_SPEAKERS = {
  en: 'priya',
  te: 'priya',
  ta: 'priya',
  kn: 'rahul',
  ml: 'rahul',
};

const CODEC_MIME_TYPES = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  aac: 'audio/aac',
  flac: 'audio/flac',
  opus: 'audio/opus',
  linear16: 'audio/pcm',
  mulaw: 'audio/mulaw',
  alaw: 'audio/alaw',
};

export function createProviderError(message, code, httpStatus = 502, retryable = false) {
  const err = new Error(message);
  err.code = code;
  err.httpStatus = httpStatus;
  err.retryable = retryable;
  return err;
}

export function isValidSarvamV4PersonaId(speakerId) {
  return typeof speakerId === 'string' && /^[a-z0-9]+_[a-z]+_[a-z0-9_]+$/.test(speakerId.trim());
}

export function isValidSarvamV3SpeakerId(speakerId) {
  return typeof speakerId === 'string' && SARVAM_V3_SPEAKERS.has(speakerId.trim());
}

function detectCrossLanguagePersona(model, voiceName, languageId) {
  if (model !== 'bulbul:v4-flash') return false;
  const parts = String(voiceName || '').split('_');
  if (parts.length < 2) return false;
  const tag = parts[1];
  return tag !== languageId;
}

export function isSarvamConfigured(env = process.env) {
  return Boolean(typeof env?.SARVAM_API_KEY === 'string' && env.SARVAM_API_KEY.trim().length > 0);
}

export function clampSarvamPace(rawRate) {
  const num = Number(rawRate);
  if (!Number.isFinite(num)) return 0.96;
  return Math.min(1.12, Math.max(0.85, Number(num.toFixed(2))));
}

export function resolveSarvamRequestSettings(env = process.env, { rate = 0.96 } = {}) {
  const rawCodec = typeof env?.SARVAM_OUTPUT_CODEC === 'string' ? env.SARVAM_OUTPUT_CODEC.trim().toLowerCase() : 'mp3';
  const codec = CODEC_MIME_TYPES[rawCodec] ? rawCodec : 'mp3';
  const useStreaming = String(env?.SARVAM_USE_STREAMING || '').toLowerCase() === 'true';
  return {
    codec,
    mimeType: CODEC_MIME_TYPES[codec],
    pace: clampSarvamPace(rate),
    sampleRate: 24000,
    useStreaming,
  };
}

export function resolveSarvamLanguageSpec(languageId = 'en', env = process.env) {
  const lang = normalizeLanguageId(languageId);
  const registrySpec = getProviderVoiceSpec(lang, TTS_PROVIDER_IDS.SARVAM);

  const langEnvKey = `SARVAM_SPEAKER_${lang.toUpperCase()}`;
  const envSpeaker =
    (typeof env?.[langEnvKey] === 'string' && env[langEnvKey].trim()) ||
    (typeof env?.SARVAM_SPEAKER === 'string' && env.SARVAM_SPEAKER.trim()) ||
    '';

  const requestedModel = typeof env?.SARVAM_MODEL === 'string' ? env.SARVAM_MODEL.trim() : '';
  let model = registrySpec.model || 'bulbul:v4-flash';

  if (requestedModel === 'bulbul:v3' || requestedModel === 'bulbul:v4-flash') {
    model = requestedModel;
  } else if (envSpeaker) {
    // Allow Malayalam cleanly on v4 when user configures a valid v4 persona ID without SARVAM_MODEL
    if (isValidSarvamV4PersonaId(envSpeaker)) {
      model = 'bulbul:v4-flash';
    } else if (isValidSarvamV3SpeakerId(envSpeaker)) {
      model = 'bulbul:v3';
    }
  }

  let voiceName;
  if (envSpeaker) {
    if (model === 'bulbul:v4-flash' && !isValidSarvamV4PersonaId(envSpeaker)) {
      throw createProviderError(
        `Configured Sarvam speaker "${envSpeaker}" is invalid for bulbul:v4-flash (expects <name>_<lang>_<style>).`,
        'INVALID_CONFIGURATION',
        400,
        false
      );
    }
    if (model === 'bulbul:v3' && !isValidSarvamV3SpeakerId(envSpeaker)) {
      throw createProviderError(
        `Configured Sarvam speaker "${envSpeaker}" is not in the supported bulbul:v3 catalog.`,
        'INVALID_CONFIGURATION',
        400,
        false
      );
    }
    voiceName = envSpeaker;
  } else if (model === 'bulbul:v3') {
    voiceName = V3_DEFAULT_SPEAKERS[lang] || 'priya';
  } else {
    voiceName =
      registrySpec.model === 'bulbul:v4-flash'
        ? registrySpec.voiceName
        : registrySpec.alternateV4VoiceName || 'shubh_enhi_ads';
  }

  const supported =
    model === 'bulbul:v4-flash' ? V4_SUPPORTED_LANGS.has(lang) : V3_SUPPORTED_LANGS.has(lang);

  return {
    languageId: lang,
    locale: registrySpec.locale,
    gender: registrySpec.gender,
    model,
    voiceName,
    isCrossLanguagePersona: detectCrossLanguagePersona(model, voiceName, lang),
    supported,
    providerKey: TTS_PROVIDER_IDS.SARVAM,
    providerName: 'sarvam-bulbul',
  };
}

export function getSarvamStatus(env = process.env) {
  let modelByLanguage = {};
  for (const lang of ['en', 'te', 'ta', 'kn', 'ml']) {
    try {
      modelByLanguage[lang] = resolveSarvamLanguageSpec(lang, env).model;
    } catch {
      modelByLanguage[lang] = 'invalid-config';
    }
  }

  return {
    id: TTS_PROVIDER_IDS.SARVAM,
    providerName: 'sarvam-bulbul',
    label: 'Sarvam Bulbul (v4 Flash across all 5 langs + v3 alternative)',
    configured: isSarvamConfigured(env),
    requiresCredentials: true,
    hasUsageCost: true,
    supportedLanguages: ['en', 'te', 'ta', 'kn', 'ml'],
    modelByLanguage,
  };
}

async function readStreamResponseBytes(response) {
  if (response?.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        chunks.push(Buffer.from(value));
      }
    }
    return Buffer.concat(chunks);
  }
  const arrayBuf = await response.arrayBuffer();
  return Buffer.from(arrayBuf);
}

export async function synthesizeWithSarvam(
  text,
  { languageId = 'en', rate = 0.96 } = {},
  { env = process.env, fetchImpl = globalThis.fetch } = {}
) {
  const apiKey = typeof env?.SARVAM_API_KEY === 'string' ? env.SARVAM_API_KEY.trim() : '';
  if (!apiKey) {
    throw createProviderError(
      'Sarvam TTS credentials are not configured on the server.',
      'MISSING_CREDENTIALS',
      503,
      false
    );
  }

  if (typeof fetchImpl !== 'function') {
    throw createProviderError('HTTP client unavailable for Sarvam TTS.', 'NETWORK_ERROR', 503, false);
  }

  const spec = resolveSarvamLanguageSpec(languageId, env);
  if (!spec.supported) {
    throw createProviderError(
      `Sarvam TTS does not support language ${spec.languageId}.`,
      'UNSUPPORTED_LANGUAGE',
      400,
      false
    );
  }

  const spokenText = prepareSpeechText(text, spec.languageId).slice(0, 2500);
  if (!spokenText) {
    throw createProviderError('Empty speech text', 'INVALID_INPUT', 400, false);
  }

  const settings = resolveSarvamRequestSettings(env, { rate });
  const endpoint = settings.useStreaming ? SARVAM_STREAM_URL : SARVAM_REST_URL;
  const timeoutMs = Math.max(2000, Number(env?.SARVAM_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS);

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  const requestBody = {
    text: spokenText,
    target_language_code: spec.locale,
    model: spec.model,
    speaker: spec.voiceName,
    pace: settings.pace,
    speech_sample_rate: settings.sampleRate,
    output_audio_codec: settings.codec,
  };

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      throw createProviderError(
        'Sarvam TTS authentication failed; verify server API key.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }

    if (response.status === 429) {
      throw createProviderError(
        'Sarvam TTS rate limit or quota reached.',
        'RATE_LIMITED',
        429,
        true
      );
    }

    if (!response.ok) {
      throw createProviderError(
        `Sarvam TTS service returned HTTP ${response.status}.`,
        'SYNTHESIS_FAILED',
        502,
        response.status >= 500
      );
    }

    const headerContentType = (response.headers?.get?.('content-type') || '').toLowerCase();
    let audioBuffer;
    let resolvedContentType = settings.mimeType;

    if (settings.useStreaming) {
      if (headerContentType.includes('application/json')) {
        throw createProviderError(
          'Sarvam HTTP streaming returned JSON instead of raw binary audio.',
          'MALFORMED_RESPONSE',
          502,
          false
        );
      }
      if (headerContentType.startsWith('audio/')) {
        resolvedContentType = headerContentType.split(';')[0].trim();
      }
      audioBuffer = await readStreamResponseBytes(response);
    } else {
      const data = await response.json();
      const firstAudio = Array.isArray(data?.audios) ? data.audios[0] : '';
      if (typeof firstAudio !== 'string' || !firstAudio.trim()) {
        throw createProviderError(
          'Sarvam TTS REST response missing base64 audio payload.',
          'MALFORMED_RESPONSE',
          502,
          false
        );
      }
      audioBuffer = Buffer.from(firstAudio, 'base64');
    }

    if (!audioBuffer || audioBuffer.length === 0) {
      throw createProviderError(
        'Sarvam TTS returned an empty audio buffer.',
        'MALFORMED_RESPONSE',
        502,
        false
      );
    }

    return {
      audioBuffer,
      contentType: resolvedContentType,
      voiceName: spec.voiceName,
      languageId: spec.languageId,
      locale: spec.locale,
      gender: spec.gender,
      isCrossLanguagePersona: spec.isCrossLanguagePersona,
      providerKey: TTS_PROVIDER_IDS.SARVAM,
      providerName: spec.providerName,
      model: spec.model,
    };
  } catch (err) {
    if (err?.code) throw err;
    if (err?.name === 'AbortError') {
      throw createProviderError(
        'Sarvam TTS request timed out.',
        'TIMEOUT',
        504,
        true
      );
    }
    throw createProviderError(
      'Unable to reach Sarvam TTS service.',
      'NETWORK_ERROR',
      502,
      true
    );
  } finally {
    clearTimeout(timeoutHandle);
  }
}

import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { normalizeLanguageId } from '../../../src/services/i18n/languageConfig.js';
import { prepareSpeechText } from '../../../src/services/tts/speechFormatter.js';
import {
  getProviderVoiceSpec,
  TTS_PROVIDER_IDS,
} from '../../../src/services/tts/voiceRegistry.js';
import { createProviderError } from './sarvamProvider.js';

/**
 * Google Cloud Text-to-Speech Chirp 3 HD Provider Adapter (Server-Side Only).
 *
 * Official Chirp 3 HD constraints honored strictly:
 * - Supports all 5 locales: `en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`.
 * - Does NOT support SSML input or `speakingRate` / `pitch` audioConfig fields -> NEVER sends them.
 * - Uses standard `POST https://texttospeech.googleapis.com/v1/text:synthesize` with `audioEncoding: "MP3"`
 *   so generated MP3 audio plays directly in browser `<Audio>` cleanly across Node and Vercel runtimes.
 * - Authenticates via `GOOGLE_APPLICATION_CREDENTIALS` JSON file, `GOOGLE_SERVICE_ACCOUNT_JSON` inline JSON,
 *   or GCE/Cloud Run metadata ADC, keeping all private keys strictly on the server.
 */

const GOOGLE_TTS_URL = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const METADATA_TOKEN_URL =
  'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';
const DEFAULT_TIMEOUT_MS = 12000;

const SUPPORTED_LANGS = new Set(['en', 'te', 'ta', 'kn', 'ml']);
const tokenCache = new Map();

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function clearGoogleTokenCache() {
  tokenCache.clear();
}

export function isGoogleTtsConfigured(env = process.env) {
  return Boolean(
    (typeof env?.GOOGLE_APPLICATION_CREDENTIALS === 'string' &&
      env.GOOGLE_APPLICATION_CREDENTIALS.trim()) ||
      (typeof env?.GOOGLE_SERVICE_ACCOUNT_JSON === 'string' &&
        env.GOOGLE_SERVICE_ACCOUNT_JSON.trim()) ||
      (typeof env?.GOOGLE_ACCESS_TOKEN === 'string' && env.GOOGLE_ACCESS_TOKEN.trim()) ||
      String(env?.GOOGLE_ADC_METADATA || '').toLowerCase() === 'true'
  );
}

export function resolveGoogleLanguageSpec(languageId = 'en', env = process.env) {
  const lang = normalizeLanguageId(languageId);
  const registrySpec = getProviderVoiceSpec(lang, TTS_PROVIDER_IDS.GOOGLE);
  const envKey = `GOOGLE_TTS_VOICE_${lang.toUpperCase()}`;
  const customVoice = typeof env?.[envKey] === 'string' ? env[envKey].trim() : '';

  return {
    languageId: lang,
    locale: registrySpec.locale,
    gender: registrySpec.gender,
    voiceName: customVoice || registrySpec.voiceName,
    model: registrySpec.model || 'chirp3-hd',
    supported: SUPPORTED_LANGS.has(lang),
    providerKey: TTS_PROVIDER_IDS.GOOGLE,
    providerName: 'google-chirp3-hd',
  };
}

export function getGoogleTtsStatus(env = process.env) {
  return {
    id: TTS_PROVIDER_IDS.GOOGLE,
    providerName: 'google-chirp3-hd',
    label: 'Google Cloud Text-to-Speech Chirp 3 HD',
    configured: isGoogleTtsConfigured(env),
    requiresCredentials: true,
    hasUsageCost: true,
    supportedLanguages: ['en', 'te', 'ta', 'kn', 'ml'],
  };
}

async function loadServiceAccountCredentials(env = process.env) {
  if (typeof env?.GOOGLE_SERVICE_ACCOUNT_JSON === 'string' && env.GOOGLE_SERVICE_ACCOUNT_JSON.trim()) {
    try {
      return JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
    } catch {
      throw createProviderError(
        'Invalid Google Cloud service account JSON configuration.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }
  }

  if (
    typeof env?.GOOGLE_APPLICATION_CREDENTIALS === 'string' &&
    env.GOOGLE_APPLICATION_CREDENTIALS.trim()
  ) {
    try {
      const raw = await readFile(env.GOOGLE_APPLICATION_CREDENTIALS.trim(), 'utf8');
      return JSON.parse(raw);
    } catch {
      throw createProviderError(
        'Unable to read or parse Google Cloud credentials file.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }
  }

  return null;
}

async function fetchGoogleAccessToken({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const staticToken =
    typeof env?.GOOGLE_ACCESS_TOKEN === 'string' ? env.GOOGLE_ACCESS_TOKEN.trim() : '';
  if (staticToken) {
    return { token: staticToken, cacheKey: null };
  }

  const creds = await loadServiceAccountCredentials(env);
  if (creds) {
    if (!creds.client_email || !creds.private_key) {
      throw createProviderError(
        'Google service account credentials missing client_email or private_key.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }

    const cacheKey = `sa:${creds.client_email}`;
    const cached = tokenCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now() + 60000) {
      return { token: cached.token, cacheKey };
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const tokenUri = creds.token_uri || GOOGLE_TOKEN_URL;
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claims = base64UrlEncode(
      JSON.stringify({
        iss: creds.client_email,
        scope: 'https://www.googleapis.com/auth/cloud-platform',
        aud: tokenUri,
        exp: nowSec + 3600,
        iat: nowSec,
      })
    );
    const unsigned = `${header}.${claims}`;

    let signature;
    try {
      const signer = crypto.createSign('RSA-SHA256');
      signer.update(unsigned);
      signer.end();
      signature = base64UrlEncode(signer.sign(creds.private_key));
    } catch {
      throw createProviderError(
        'Failed to sign Google Cloud service account assertion.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }

    const assertion = `${unsigned}.${signature}`;
    const tokenRes = await fetchImpl(tokenUri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(
        assertion
      )}`,
    });

    if (!tokenRes.ok) {
      const code =
        tokenRes.status === 400 || tokenRes.status === 401 || tokenRes.status === 403
          ? 'INVALID_CREDENTIALS'
          : 'SYNTHESIS_FAILED';
      throw createProviderError(
        'Google Cloud OAuth token exchange failed.',
        code,
        503,
        false
      );
    }

    const tokenData = await tokenRes.json();
    if (!tokenData?.access_token) {
      throw createProviderError(
        'Google Cloud OAuth response missing access token.',
        'MALFORMED_RESPONSE',
        502,
        false
      );
    }

    const ttlMs = (Number(tokenData.expires_in) || 3600) * 1000;
    tokenCache.set(cacheKey, {
      token: tokenData.access_token,
      expiresAt: Date.now() + ttlMs,
    });
    return { token: tokenData.access_token, cacheKey };
  }

  if (String(env?.GOOGLE_ADC_METADATA || '').toLowerCase() === 'true') {
    const metaRes = await fetchImpl(METADATA_TOKEN_URL, {
      headers: { 'Metadata-Flavor': 'Google' },
    });
    if (!metaRes.ok) {
      throw createProviderError(
        'Google Cloud ADC metadata server did not grant an access token.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }
    const metaJson = await metaRes.json();
    if (!metaJson?.access_token) {
      throw createProviderError(
        'Invalid Google Cloud metadata token response.',
        'MALFORMED_RESPONSE',
        502,
        false
      );
    }
    return { token: metaJson.access_token, cacheKey: null };
  }

  throw createProviderError(
    'Google Cloud TTS credentials are not configured on the server.',
    'MISSING_CREDENTIALS',
    503,
    false
  );
}

export async function synthesizeWithGoogleChirp3(
  text,
  { languageId = 'en' } = {},
  { env = process.env, fetchImpl = globalThis.fetch } = {}
) {
  if (!isGoogleTtsConfigured(env)) {
    throw createProviderError(
      'Google Cloud TTS credentials are not configured on the server.',
      'MISSING_CREDENTIALS',
      503,
      false
    );
  }

  if (typeof fetchImpl !== 'function') {
    throw createProviderError('HTTP client unavailable for Google Cloud TTS.', 'NETWORK_ERROR', 503, false);
  }

  const spec = resolveGoogleLanguageSpec(languageId, env);
  if (!spec.supported) {
    throw createProviderError(
      `Google Chirp 3 HD does not support language ${spec.languageId}.`,
      'UNSUPPORTED_LANGUAGE',
      400,
      false
    );
  }

  // Chirp 3 HD accepts plain text only (no SSML tags, no rate/pitch settings)
  const spokenText = prepareSpeechText(text, spec.languageId).slice(0, 2500);
  if (!spokenText) {
    throw createProviderError('Empty speech text', 'INVALID_INPUT', 400, false);
  }

  const timeoutMs = Math.max(2000, Number(env?.GOOGLE_TTS_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS);
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  let authInfo;
  try {
    authInfo = await fetchGoogleAccessToken({ env, fetchImpl });

    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: `Bearer ${authInfo.token}`,
    };
    if (typeof env?.GOOGLE_CLOUD_PROJECT === 'string' && env.GOOGLE_CLOUD_PROJECT.trim()) {
      headers['x-goog-user-project'] = env.GOOGLE_CLOUD_PROJECT.trim();
    }

    // Strict Chirp 3 HD payload: text only (never SSML), audioEncoding MP3 (never speakingRate/pitch)
    const payload = {
      input: { text: spokenText },
      voice: {
        languageCode: spec.locale,
        name: spec.voiceName,
      },
      audioConfig: {
        audioEncoding: 'MP3',
      },
    };

    const response = await fetchImpl(GOOGLE_TTS_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      if (authInfo?.cacheKey) tokenCache.delete(authInfo.cacheKey);
      throw createProviderError(
        'Google Cloud TTS authentication or permission denied.',
        'INVALID_CREDENTIALS',
        503,
        false
      );
    }

    if (response.status === 429) {
      throw createProviderError(
        'Google Cloud TTS rate limit or quota exceeded.',
        'RATE_LIMITED',
        429,
        true
      );
    }

    if (!response.ok) {
      throw createProviderError(
        `Google Cloud TTS returned HTTP ${response.status}.`,
        'SYNTHESIS_FAILED',
        502,
        response.status >= 500
      );
    }

    const data = await response.json();
    if (typeof data?.audioContent !== 'string' || !data.audioContent.trim()) {
      throw createProviderError(
        'Google Cloud TTS returned an empty or malformed audio payload.',
        'MALFORMED_RESPONSE',
        502,
        false
      );
    }

    const audioBuffer = Buffer.from(data.audioContent, 'base64');
    if (!audioBuffer || audioBuffer.length === 0) {
      throw createProviderError(
        'Google Cloud TTS decoded an empty audio buffer.',
        'MALFORMED_RESPONSE',
        502,
        false
      );
    }

    return {
      audioBuffer,
      contentType: 'audio/mpeg',
      voiceName: spec.voiceName,
      languageId: spec.languageId,
      locale: spec.locale,
      gender: spec.gender,
      providerKey: TTS_PROVIDER_IDS.GOOGLE,
      providerName: spec.providerName,
      model: spec.model,
    };
  } catch (err) {
    if (err?.code) throw err;
    if (err?.name === 'AbortError') {
      throw createProviderError(
        'Google Cloud TTS request timed out.',
        'TIMEOUT',
        504,
        true
      );
    }
    throw createProviderError(
      'Unable to reach Google Cloud TTS service.',
      'NETWORK_ERROR',
      502,
      true
    );
  } finally {
    clearTimeout(timeoutHandle);
  }
}

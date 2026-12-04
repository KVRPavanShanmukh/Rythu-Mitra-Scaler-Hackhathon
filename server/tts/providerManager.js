import { normalizeLanguageId } from '../../src/services/i18n/languageConfig.js';
import { maskPiiForExternalSpeech } from '../../src/services/tts/speechFormatter.js';
import {
  normalizeProviderKey,
  TTS_PROVIDER_IDS,
  VOICE_REGISTRY,
} from '../../src/services/tts/voiceRegistry.js';
import {
  getExistingEdgeStatus,
  isExistingEdgeLanguageSupported,
  resolveExistingEdgeSpec,
  synthesizeWithExistingEdge,
} from './providers/existingEdgeProvider.js';
import {
  getGoogleTtsStatus,
  isGoogleTtsConfigured,
  resolveGoogleLanguageSpec,
  synthesizeWithGoogleChirp3,
} from './providers/googleTtsProvider.js';
import {
  createProviderError,
  getSarvamStatus,
  isSarvamConfigured,
  resolveSarvamLanguageSpec,
  resolveSarvamRequestSettings,
  synthesizeWithSarvam,
} from './providers/sarvamProvider.js';

/**
 * Unified Multi-Provider TTS Manager for Rythu Mitra.
 *
 * Supported `TTS_PROVIDER` configurations:
 * - `existing` (alias `msedge-tts`, DEFAULT when unset): Preserves exact existing Microsoft neural voices with zero API keys.
 * - `sarvam`: Uses Sarvam Bulbul (v4 Flash for en/te/ta/kn, v3 for ml) only when configured & supported.
 * - `google`: Uses Google Cloud Chirp 3 HD only when configured & supported.
 * - `auto`: Evaluates configured providers in explicit priority order (`SARVAM -> GOOGLE -> EXISTING` or `TTS_AUTO_ORDER`),
 *           filtering strictly to configured & language-compatible providers, never mixing providers inside one response.
 * - `browser` / `disabled`: Forces HTTP 503 so frontend cleanly activates matching-language Web SpeechSynthesis.
 */

const MAX_TEXT_LENGTH = 2500;
const MAX_CACHE_ENTRIES = 120;
const DEFAULT_AUTO_ORDER = [
  TTS_PROVIDER_IDS.SARVAM,
  TTS_PROVIDER_IDS.GOOGLE,
  TTS_PROVIDER_IDS.EXISTING,
];

const sharedAudioCache = new Map();

export function clearTtsAudioCache() {
  sharedAudioCache.clear();
}

function getAutoPriorityOrder(env = process.env) {
  const custom = typeof env?.TTS_AUTO_ORDER === 'string' ? env.TTS_AUTO_ORDER.trim() : '';
  if (!custom) return DEFAULT_AUTO_ORDER;

  const parsed = custom
    .split(',')
    .map((p) => normalizeProviderKey(p))
    .filter((p) =>
      p === TTS_PROVIDER_IDS.SARVAM ||
      p === TTS_PROVIDER_IDS.GOOGLE ||
      p === TTS_PROVIDER_IDS.EXISTING
    );

  return parsed.length > 0 ? [...new Set(parsed)] : DEFAULT_AUTO_ORDER;
}

export function getProvidersSummary(env = process.env) {
  const configuredDefault = normalizeProviderKey(env?.TTS_PROVIDER || TTS_PROVIDER_IDS.EXISTING);
  const existing = getExistingEdgeStatus();
  const sarvam = getSarvamStatus(env);
  const google = getGoogleTtsStatus(env);

  const voicesByLanguage = {};
  for (const langId of Object.keys(VOICE_REGISTRY)) {
    const profile = VOICE_REGISTRY[langId];
    const sarvamSpec = resolveSarvamLanguageSpec(langId, env);
    const googleSpec = resolveGoogleLanguageSpec(langId, env);
    voicesByLanguage[langId] = {
      locale: profile.locale,
      existing: {
        providerName: profile.providers.neural.providerName,
        model: profile.providers.neural.model,
        voiceId: profile.providers.neural.voiceName,
        gender: profile.providers.neural.gender,
      },
      sarvam: {
        providerName: sarvamSpec.providerName,
        model: sarvamSpec.model,
        voiceId: sarvamSpec.voiceName,
        gender: sarvamSpec.gender,
        isCrossLanguagePersona: Boolean(sarvamSpec.isCrossLanguagePersona),
        supported: sarvamSpec.supported,
      },
      google: {
        providerName: googleSpec.providerName,
        model: googleSpec.model,
        voiceId: googleSpec.voiceName,
        gender: googleSpec.gender,
        supported: googleSpec.supported,
      },
    };
  }

  return {
    defaultProvider: configuredDefault,
    providers: [
      { ...existing, voicesByLanguage: Object.fromEntries(Object.entries(voicesByLanguage).map(([k, v]) => [k, v.existing])) },
      { ...sarvam, voicesByLanguage: Object.fromEntries(Object.entries(voicesByLanguage).map(([k, v]) => [k, v.sarvam])) },
      { ...google, voicesByLanguage: Object.fromEntries(Object.entries(voicesByLanguage).map(([k, v]) => [k, v.google])) },
    ],
  };
}

export function isProviderOverrideAllowed(providerOverride, env = process.env) {
  if (!providerOverride) return true;
  const requested = normalizeProviderKey(providerOverride);
  const configured = normalizeProviderKey(env?.TTS_PROVIDER || TTS_PROVIDER_IDS.EXISTING);
  if (requested === configured) return true;

  const allowFlag = String(env?.TTS_ALLOW_PROVIDER_OVERRIDE || '').trim().toLowerCase();
  if (allowFlag === 'false') return false;

  const allowedList =
    typeof env?.TTS_ALLOWED_PROVIDERS === 'string' && env.TTS_ALLOWED_PROVIDERS.trim()
      ? env.TTS_ALLOWED_PROVIDERS.split(',').map((p) => normalizeProviderKey(p))
      : null;

  if (allowFlag === 'true') {
    return allowedList ? allowedList.includes(requested) : true;
  }

  // In production, restrict client provider overrides unless explicitly enabled
  if (env?.NODE_ENV === 'production') {
    return false;
  }

  return allowedList ? allowedList.includes(requested) : true;
}

export function selectCandidateProviders({
  configuredProvider = TTS_PROVIDER_IDS.EXISTING,
  providerOverride = null,
  languageId = 'en',
  env = process.env,
} = {}) {
  const lang = normalizeLanguageId(languageId);
  if (providerOverride && !isProviderOverrideAllowed(providerOverride, env)) {
    throw createProviderError(
      'Requested TTS provider override is not permitted by server configuration.',
      'PROVIDER_OVERRIDE_DISABLED',
      403,
      false
    );
  }
  const mode = normalizeProviderKey(providerOverride || configuredProvider);

  if (mode === TTS_PROVIDER_IDS.BROWSER || mode === TTS_PROVIDER_IDS.DISABLED) {
    throw createProviderError(
      'Neural TTS is disabled by configuration; browser SpeechSynthesis fallback active.',
      'PROVIDER_DISABLED',
      503,
      false
    );
  }

  if (mode === TTS_PROVIDER_IDS.EXISTING) {
    if (!isExistingEdgeLanguageSupported(lang)) {
      throw createProviderError(
        `Existing neural provider does not support ${lang}.`,
        'UNSUPPORTED_LANGUAGE',
        400,
        false
      );
    }
    return [TTS_PROVIDER_IDS.EXISTING];
  }

  if (mode === TTS_PROVIDER_IDS.SARVAM) {
    if (!isSarvamConfigured(env)) {
      throw createProviderError(
        'Sarvam Bulbul TTS selected but SARVAM_API_KEY is not configured.',
        'MISSING_CREDENTIALS',
        503,
        false
      );
    }
    const spec = resolveSarvamLanguageSpec(lang, env);
    if (!spec.supported) {
      throw createProviderError(
        `Sarvam Bulbul does not support language ${lang}.`,
        'UNSUPPORTED_LANGUAGE',
        400,
        false
      );
    }
    return [TTS_PROVIDER_IDS.SARVAM];
  }

  if (mode === TTS_PROVIDER_IDS.GOOGLE) {
    if (!isGoogleTtsConfigured(env)) {
      throw createProviderError(
        'Google Chirp 3 HD selected but Google Cloud credentials are not configured.',
        'MISSING_CREDENTIALS',
        503,
        false
      );
    }
    const spec = resolveGoogleLanguageSpec(lang, env);
    if (!spec.supported) {
      throw createProviderError(
        `Google Chirp 3 HD does not support language ${lang}.`,
        'UNSUPPORTED_LANGUAGE',
        400,
        false
      );
    }
    return [TTS_PROVIDER_IDS.GOOGLE];
  }

  // `auto`: choose configured & language-compatible providers in priority order without empty gaps
  const candidates = [];
  for (const id of getAutoPriorityOrder(env)) {
    if (id === TTS_PROVIDER_IDS.SARVAM && isSarvamConfigured(env) && resolveSarvamLanguageSpec(lang, env).supported) {
      candidates.push(TTS_PROVIDER_IDS.SARVAM);
    } else if (id === TTS_PROVIDER_IDS.GOOGLE && isGoogleTtsConfigured(env) && resolveGoogleLanguageSpec(lang, env).supported) {
      candidates.push(TTS_PROVIDER_IDS.GOOGLE);
    } else if (id === TTS_PROVIDER_IDS.EXISTING && isExistingEdgeLanguageSupported(lang)) {
      candidates.push(TTS_PROVIDER_IDS.EXISTING);
    }
  }

  if (candidates.length === 0) {
    throw createProviderError(
      `No neural TTS provider is available for language ${lang}.`,
      'SYNTHESIS_FAILED',
      503,
      false
    );
  }

  return candidates;
}

export function buildServerAudioCacheKey({
  candidateKey,
  languageId,
  rate = 0.95,
  pitch = '+0Hz',
  text,
  env = process.env,
}) {
  const cleanText = maskPiiForExternalSpeech(String(text || '').trim().slice(0, MAX_TEXT_LENGTH)).trim();
  if (candidateKey === TTS_PROVIDER_IDS.SARVAM) {
    const spec = resolveSarvamLanguageSpec(languageId, env);
    const settings = resolveSarvamRequestSettings(env, { rate });
    return [
      spec.providerKey,
      spec.model,
      spec.voiceName,
      spec.languageId,
      `pace=${settings.pace},codec=${settings.codec},stream=${settings.useStreaming}`,
      cleanText,
    ].join('|');
  }
  if (candidateKey === TTS_PROVIDER_IDS.GOOGLE) {
    const spec = resolveGoogleLanguageSpec(languageId, env);
    return [
      spec.providerKey,
      spec.model,
      spec.voiceName,
      spec.languageId,
      'encoding=MP3',
      cleanText,
    ].join('|');
  }
  const spec = resolveExistingEdgeSpec(languageId, { rate, pitch });
  return [
    spec.providerKey,
    spec.model,
    spec.voiceName,
    spec.languageId,
    `rate=${spec.rate},pitch=${spec.pitch}`,
    cleanText,
  ].join('|');
}

export async function synthesizeWithProviderManager(
  text,
  {
    languageId = 'en',
    rate = 0.95,
    pitch = '+0Hz',
    provider = null,
  } = {},
  {
    env = process.env,
    cache = sharedAudioCache,
    adapters = {},
  } = {}
) {
  const cleanInput =
    typeof text === 'string'
      ? maskPiiForExternalSpeech(text.trim().slice(0, MAX_TEXT_LENGTH)).trim()
      : '';
  if (!cleanInput) {
    throw createProviderError('Text is required', 'INVALID_INPUT', 400, false);
  }

  const lang = normalizeLanguageId(languageId);
  const configuredProvider = normalizeProviderKey(env?.TTS_PROVIDER || TTS_PROVIDER_IDS.EXISTING);
  const requestedOverride = provider ? normalizeProviderKey(provider) : null;

  // Reject disabling/invalid explicit override mismatch if `TTS_PROVIDER` itself is disabled unless explicit UI test?
  // Note: When `TTS_PROVIDER=browser|disabled` is explicitly set globally, always return disabled (503) so disable switch works cleanly.
  if (
    configuredProvider === TTS_PROVIDER_IDS.BROWSER ||
    configuredProvider === TTS_PROVIDER_IDS.DISABLED
  ) {
    throw createProviderError(
      'Neural TTS disabled; browser SpeechSynthesis fallback active.',
      'PROVIDER_DISABLED',
      503,
      false
    );
  }

  const candidates = selectCandidateProviders({
    configuredProvider,
    providerOverride: requestedOverride,
    languageId: lang,
    env,
  });

  const synthesizeExisting = adapters.existing || synthesizeWithExistingEdge;
  const synthesizeSarvam = adapters.sarvam || ((txt, opts) => synthesizeWithSarvam(txt, opts, { env }));
  const synthesizeGoogle = adapters.google || ((txt, opts) => synthesizeWithGoogleChirp3(txt, opts, { env }));

  let lastError = null;

  for (let i = 0; i < candidates.length; i += 1) {
    const candidateKey = candidates[i];
    const cacheKey = buildServerAudioCacheKey({
      candidateKey,
      languageId: lang,
      rate,
      pitch,
      text: cleanInput,
      env,
    });
    const startedAt = Date.now();

    if (cache && cache.has(cacheKey)) {
      const cached = cache.get(cacheKey);
      return {
        ...cached,
        cached: true,
        latencyMs: Date.now() - startedAt,
        fallbackActivated: i > 0,
      };
    }

    try {
      let result;
      if (candidateKey === TTS_PROVIDER_IDS.SARVAM) {
        result = await synthesizeSarvam(cleanInput, { languageId: lang, rate, pitch });
      } else if (candidateKey === TTS_PROVIDER_IDS.GOOGLE) {
        result = await synthesizeGoogle(cleanInput, { languageId: lang, rate, pitch });
      } else {
        result = await synthesizeExisting(cleanInput, { languageId: lang, rate, pitch });
      }

      const latencyMs = Date.now() - startedAt;
      const finalResult = {
        ...result,
        cached: false,
        latencyMs,
        fallbackActivated: i > 0,
      };

      if (cache && finalResult.audioBuffer?.length > 0) {
        if (cache.size >= MAX_CACHE_ENTRIES) {
          const oldest = cache.keys().next().value;
          cache.delete(oldest);
        }
        cache.set(cacheKey, finalResult);
      }

      return finalResult;
    } catch (err) {
      lastError = err;
      // Only proceed to the next candidate inside `auto` mode when additional candidates remain
      if (i + 1 < candidates.length) {
        continue;
      }
    }
  }

  throw (
    lastError ||
    createProviderError('All configured neural TTS providers failed.', 'SYNTHESIS_FAILED', 502, false)
  );
}

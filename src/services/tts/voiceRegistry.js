/**
 * Multilingual Voice Registry (`language -> provider -> voice -> capabilities`).
 *
 * Preserved Primary Neural Voices & Gender Configuration (Existing Microsoft Provider):
 * 1. English (India):   en-IN-NeerjaExpressiveNeural (Female)
 * 2. Telugu (India):    te-IN-ShrutiNeural           (Female)
 * 3. Tamil (India):     ta-IN-PallaviNeural          (Female)
 * 4. Kannada (India):   kn-IN-GaganNeural            (Male)
 * 5. Malayalam (India): ml-IN-MidhunNeural           (Male)
 *
 * Optional Cloud Provider Catalogs (Server-Side Opt-In via env credentials):
 * - Existing (`msedge-tts`): Unofficial consumer-service integration with NO guaranteed SLA.
 * - Sarvam Bulbul (`sarvam`):
 *   - `bulbul:v4-flash` supports all 5 locales (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, and `ml-IN` via a valid v4 persona, though dedicated `_ml_` personas are unavailable).
 *   - `simran_en_customer` / `shubh_enhi_ads` when paired with `te-IN`, `ta-IN`, `kn-IN`, or `ml-IN` are cross-language persona choices (no native-language persona optimization claimed; override anytime via `SARVAM_SPEAKER_*`).
 *   - `bulbul:v3` remains available cleanly as an alternative across all 5 languages (`SARVAM_MODEL=bulbul:v3` or default `ml` alternative `rahul`).
 * - Google Cloud Text-to-Speech Chirp 3 HD (`google`):
 *   - Supports all 5 languages (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`) via verified `*-Chirp3-HD-*` voices.
 *   - Does NOT support SSML, `speakingRate`, or `pitch`.
 */

import { normalizeLanguageId } from '../i18n/languageConfig.js';

export const TTS_PROVIDER_IDS = {
  EXISTING: 'existing',
  SARVAM: 'sarvam',
  GOOGLE: 'google',
  AUTO: 'auto',
  BROWSER: 'browser',
  DISABLED: 'disabled',
};

export const VOICE_REGISTRY = {
  en: {
    languageId: 'en',
    locale: 'en-IN',
    providers: {
      neural: {
        providerKey: 'existing',
        providerName: 'msedge-tts',
        model: 'neural-edge',
        voiceName: 'en-IN-NeerjaExpressiveNeural',
        alternateVoices: [],
        locale: 'en-IN',
        gender: 'Female',
        verified: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: true,
        supportsNativeEmotionTags: false,
        supportsRegionalAccents: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
      sarvam: {
        providerKey: 'sarvam',
        providerName: 'sarvam-bulbul',
        model: 'bulbul:v4-flash',
        voiceName: 'simran_en_customer',
        isCrossLanguagePersona: false,
        locale: 'en-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsStreaming: true,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      google: {
        providerKey: 'google',
        providerName: 'google-chirp3-hd',
        model: 'chirp3-hd',
        voiceName: 'en-IN-Chirp3-HD-Aoede',
        locale: 'en-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: false,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: false,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      browser: {
        providerKey: 'browser',
        providerName: 'WebSpeechSynthesis',
        localePrefix: 'en',
        preferredLocales: ['en-IN', 'en-GB', 'en-US'],
        preferredGender: 'Female',
        preferredNameHints: ['neerja'],
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsNativeEmotionTags: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
    },
  },
  te: {
    languageId: 'te',
    locale: 'te-IN',
    providers: {
      neural: {
        providerKey: 'existing',
        providerName: 'msedge-tts',
        model: 'neural-edge',
        voiceName: 'te-IN-ShrutiNeural',
        alternateVoices: [],
        locale: 'te-IN',
        gender: 'Female',
        verified: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: true,
        supportsNativeEmotionTags: false,
        supportsRegionalAccents: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
      sarvam: {
        providerKey: 'sarvam',
        providerName: 'sarvam-bulbul',
        model: 'bulbul:v4-flash',
        voiceName: 'simran_en_customer',
        isCrossLanguagePersona: true,
        locale: 'te-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsStreaming: true,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      google: {
        providerKey: 'google',
        providerName: 'google-chirp3-hd',
        model: 'chirp3-hd',
        voiceName: 'te-IN-Chirp3-HD-Aoede',
        locale: 'te-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: false,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: false,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      browser: {
        providerKey: 'browser',
        providerName: 'WebSpeechSynthesis',
        localePrefix: 'te',
        preferredLocales: ['te-IN'],
        preferredGender: 'Female',
        preferredNameHints: ['shruti'],
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsNativeEmotionTags: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
    },
  },
  ta: {
    languageId: 'ta',
    locale: 'ta-IN',
    providers: {
      neural: {
        providerKey: 'existing',
        providerName: 'msedge-tts',
        model: 'neural-edge',
        voiceName: 'ta-IN-PallaviNeural',
        alternateVoices: [],
        locale: 'ta-IN',
        gender: 'Female',
        verified: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: true,
        supportsNativeEmotionTags: false,
        supportsRegionalAccents: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
      sarvam: {
        providerKey: 'sarvam',
        providerName: 'sarvam-bulbul',
        model: 'bulbul:v4-flash',
        voiceName: 'simran_en_customer',
        isCrossLanguagePersona: true,
        locale: 'ta-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsStreaming: true,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      google: {
        providerKey: 'google',
        providerName: 'google-chirp3-hd',
        model: 'chirp3-hd',
        voiceName: 'ta-IN-Chirp3-HD-Aoede',
        locale: 'ta-IN',
        gender: 'Female',
        supported: true,
        supportsRateControl: false,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: false,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      browser: {
        providerKey: 'browser',
        providerName: 'WebSpeechSynthesis',
        localePrefix: 'ta',
        preferredLocales: ['ta-IN'],
        preferredGender: 'Female',
        preferredNameHints: ['pallavi'],
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsNativeEmotionTags: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
    },
  },
  kn: {
    languageId: 'kn',
    locale: 'kn-IN',
    providers: {
      neural: {
        providerKey: 'existing',
        providerName: 'msedge-tts',
        model: 'neural-edge',
        voiceName: 'kn-IN-GaganNeural',
        alternateVoices: [],
        locale: 'kn-IN',
        gender: 'Male',
        verified: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: true,
        supportsNativeEmotionTags: false,
        supportsRegionalAccents: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
      sarvam: {
        providerKey: 'sarvam',
        providerName: 'sarvam-bulbul',
        model: 'bulbul:v4-flash',
        voiceName: 'shubh_enhi_ads',
        isCrossLanguagePersona: true,
        locale: 'kn-IN',
        gender: 'Male',
        supported: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsStreaming: true,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      google: {
        providerKey: 'google',
        providerName: 'google-chirp3-hd',
        model: 'chirp3-hd',
        voiceName: 'kn-IN-Chirp3-HD-Charon',
        locale: 'kn-IN',
        gender: 'Male',
        supported: true,
        supportsRateControl: false,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: false,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      browser: {
        providerKey: 'browser',
        providerName: 'WebSpeechSynthesis',
        localePrefix: 'kn',
        preferredLocales: ['kn-IN'],
        preferredGender: 'Male',
        preferredNameHints: ['gagan'],
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsNativeEmotionTags: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
    },
  },
  ml: {
    languageId: 'ml',
    locale: 'ml-IN',
    providers: {
      neural: {
        providerKey: 'existing',
        providerName: 'msedge-tts',
        model: 'neural-edge',
        voiceName: 'ml-IN-MidhunNeural',
        alternateVoices: [],
        locale: 'ml-IN',
        gender: 'Male',
        verified: true,
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: true,
        supportsNativeEmotionTags: false,
        supportsRegionalAccents: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
      sarvam: {
        providerKey: 'sarvam',
        providerName: 'sarvam-bulbul',
        // Both bulbul:v3 (`rahul`) and bulbul:v4-flash (valid cross-language v4 persona) support ml-IN.
        model: 'bulbul:v3',
        voiceName: 'rahul',
        alternateV4Model: 'bulbul:v4-flash',
        alternateV4VoiceName: 'shubh_enhi_ads',
        isCrossLanguagePersona: false,
        locale: 'ml-IN',
        gender: 'Male',
        supported: true,
        supportsRateControl: true,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: true,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      google: {
        providerKey: 'google',
        providerName: 'google-chirp3-hd',
        model: 'chirp3-hd',
        voiceName: 'ml-IN-Chirp3-HD-Charon',
        locale: 'ml-IN',
        gender: 'Male',
        supported: true,
        supportsRateControl: false,
        supportsPitchControl: false,
        supportsSsmlProsody: false,
        supportsStreaming: false,
        requiresCredentials: true,
        hasUsageCost: true,
      },
      browser: {
        providerKey: 'browser',
        providerName: 'WebSpeechSynthesis',
        localePrefix: 'ml',
        preferredLocales: ['ml-IN'],
        preferredGender: 'Male',
        preferredNameHints: ['midhun'],
        supportsRateControl: true,
        supportsPitchControl: true,
        supportsSsmlProsody: false,
        supportsNativeEmotionTags: false,
        requiresCredentials: false,
        hasUsageCost: false,
      },
    },
  },
};

export const ALLOWED_NEURAL_VOICES = new Set(
  Object.values(VOICE_REGISTRY).map((entry) => entry.providers.neural.voiceName)
);

export function getVoiceProfile(languageId) {
  const normalized = normalizeLanguageId(languageId);
  return VOICE_REGISTRY[normalized] || VOICE_REGISTRY.en;
}

export function normalizeProviderKey(rawProvider) {
  const normalized = String(rawProvider || '').trim().toLowerCase();
  if (!normalized || normalized === 'msedge-tts' || normalized === 'existing' || normalized === 'microsoft') {
    return TTS_PROVIDER_IDS.EXISTING;
  }
  if (normalized === 'sarvam' || normalized === 'sarvam-bulbul' || normalized === 'bulbul') {
    return TTS_PROVIDER_IDS.SARVAM;
  }
  if (normalized === 'google' || normalized === 'google-chirp3-hd' || normalized === 'chirp3') {
    return TTS_PROVIDER_IDS.GOOGLE;
  }
  if (normalized === 'auto') return TTS_PROVIDER_IDS.AUTO;
  if (normalized === 'browser') return TTS_PROVIDER_IDS.BROWSER;
  if (normalized === 'disabled' || normalized === 'off' || normalized === 'none') {
    return TTS_PROVIDER_IDS.DISABLED;
  }
  return TTS_PROVIDER_IDS.EXISTING;
}

export function getProviderVoiceSpec(languageId, providerKey = TTS_PROVIDER_IDS.EXISTING) {
  const profile = getVoiceProfile(languageId);
  const key = normalizeProviderKey(providerKey);
  if (key === TTS_PROVIDER_IDS.SARVAM) return profile.providers.sarvam;
  if (key === TTS_PROVIDER_IDS.GOOGLE) return profile.providers.google;
  if (key === TTS_PROVIDER_IDS.BROWSER) return profile.providers.browser;
  return profile.providers.neural;
}

/**
 * Deterministic primary voice resolution per language.
 * Never rotates alternates or switches genders for default `existing` provider.
 */
export function resolveNeuralVoice(languageId, _ignoredOverride, providerKey = TTS_PROVIDER_IDS.EXISTING) {
  return getProviderVoiceSpec(languageId, providerKey).voiceName;
}

/**
 * Creates an immutable voice lock for a single assistant response so voice ID,
 * locale, gender, and provider remain identical across every segment and playback cycle.
 */
export function lockVoiceConfiguration(languageId, providerKey = TTS_PROVIDER_IDS.EXISTING) {
  const profile = getVoiceProfile(languageId);
  const resolvedKey = normalizeProviderKey(providerKey);
  const spec = getProviderVoiceSpec(
    profile.languageId,
    resolvedKey === TTS_PROVIDER_IDS.AUTO ? TTS_PROVIDER_IDS.EXISTING : resolvedKey
  );
  return Object.freeze({
    languageId: profile.languageId,
    locale: spec.locale || profile.locale,
    voiceName: spec.voiceName || profile.providers.neural.voiceName,
    gender: spec.gender || profile.providers.neural.gender,
    providerKey: resolvedKey,
    providerName: spec.providerName,
    model: spec.model || null,
    isCrossLanguagePersona: Boolean(spec.isCrossLanguagePersona),
    supportsSsmlProsody: Boolean(spec.supportsSsmlProsody),
    supportsRateControl: Boolean(spec.supportsRateControl),
    supportsPitchControl: Boolean(spec.supportsPitchControl),
  });
}

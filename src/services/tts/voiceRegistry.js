/**
 * Multilingual Voice Registry (`language -> provider -> voice -> capabilities`).
 *
 * Deterministic Primary Voice & Gender Configuration:
 * 1. English (India):   en-IN-NeerjaExpressiveNeural (Female)
 * 2. Telugu (India):    te-IN-ShrutiNeural           (Female)
 * 3. Tamil (India):     ta-IN-PallaviNeural          (Female)
 * 4. Kannada (India):   kn-IN-GaganNeural            (Male)
 * 5. Malayalam (India): ml-IN-MidhunNeural           (Male)
 *
 * All five voices support SSML `<prosody>` (`rate` and `pitch`) inside a single `<voice>` wrapper.
 * None support `<mstts:express-as>` emotion tags or `<break>` tags over `msedge-tts` consumer WebSockets,
 * and none generate district-level sub-regional spoken accents.
 * Zero API keys or paid accounts are required.
 */

import { normalizeLanguageId } from '../i18n/languageConfig.js';

export const VOICE_REGISTRY = {
  en: {
    languageId: 'en',
    locale: 'en-IN',
    providers: {
      neural: {
        providerName: 'msedge-tts',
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
      browser: {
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
        providerName: 'msedge-tts',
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
      browser: {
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
        providerName: 'msedge-tts',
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
      browser: {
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
        providerName: 'msedge-tts',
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
      browser: {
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
        providerName: 'msedge-tts',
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
      browser: {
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

/**
 * Deterministic primary voice resolution per language.
 * Never rotates alternates or switches genders.
 */
export function resolveNeuralVoice(languageId) {
  return getVoiceProfile(languageId).providers.neural.voiceName;
}

/**
 * Creates an immutable voice lock for a single assistant response so voice ID,
 * locale, gender, and provider remain identical across every segment and playback cycle.
 */
export function lockVoiceConfiguration(languageId) {
  const profile = getVoiceProfile(languageId);
  const neural = profile.providers.neural;
  return Object.freeze({
    languageId: profile.languageId,
    locale: neural.locale,
    voiceName: neural.voiceName,
    gender: neural.gender,
    providerName: neural.providerName,
  });
}

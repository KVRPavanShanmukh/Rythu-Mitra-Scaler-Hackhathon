/**
 * Multilingual Voice Registry (`language -> provider -> voice -> capabilities`).
 *
 * Every voice identifier listed below was queried and tested directly via
 * `msedge-tts` `getVoices()` and SSML synthesis probes on 2026-11-29.
 *
 * Honest capability boundary:
 * - All five South Indian / Indian English voices support SSML `<prosody>` (`rate` and `pitch`).
 * - None expose native `<mstts:express-as style="...">` emotion tags over the free consumer `msedge-tts` endpoint.
 * - None generate sub-regional spoken accents (e.g. Kongu vs Madurai Tamil); they speak standard Indian voices.
 * - Zero API keys or paid accounts are required for either `msedge-tts` neural voices or Web `SpeechSynthesis`.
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
        alternateVoices: ['en-IN-NeerjaNeural'],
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
  Object.values(VOICE_REGISTRY).flatMap((entry) => [
    entry.providers.neural.voiceName,
    ...(entry.providers.neural.alternateVoices || []),
  ])
);

export function getVoiceProfile(languageId) {
  const normalized = normalizeLanguageId(languageId);
  return VOICE_REGISTRY[normalized] || VOICE_REGISTRY.en;
}

export function resolveNeuralVoice(languageId, requestedVoice) {
  const profile = getVoiceProfile(languageId);
  const neural = profile.providers.neural;
  if (
    requestedVoice &&
    (requestedVoice === neural.voiceName ||
      neural.alternateVoices?.includes(requestedVoice))
  ) {
    return requestedVoice;
  }
  return neural.voiceName;
}

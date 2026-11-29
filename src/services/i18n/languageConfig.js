/**
 * Centralized Multilingual Language Configuration for Rythu Mitra.
 *
 * All UI copy, speech recognition locales (`lang`), TTS voice routing,
 * regional contexts, and assistant conversation packs key off these IDs.
 * Default application language is always English (`en`) until the farmer
 * explicitly selects another language.
 */

export const DEFAULT_LANGUAGE = 'en';

export const LANGUAGE_IDS = {
  ENGLISH: 'en',
  TELUGU: 'te',
  TAMIL: 'ta',
  KANNADA: 'kn',
  MALAYALAM: 'ml',
};

export const LANGUAGE_CONFIGS = {
  [LANGUAGE_IDS.ENGLISH]: {
    id: 'en',
    locale: 'en-IN',
    speechRecognitionLang: 'en-IN',
    nativeName: 'English',
    englishName: 'English (India)',
    regionSummary: 'Pan-India / South India',
    defaultRegionId: 'indian_english',
    shortBadge: 'EN',
  },
  [LANGUAGE_IDS.TELUGU]: {
    id: 'te',
    locale: 'te-IN',
    speechRecognitionLang: 'te-IN',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    regionSummary: 'Andhra Pradesh & Telangana',
    defaultRegionId: 'coastal',
    shortBadge: 'తె',
  },
  [LANGUAGE_IDS.TAMIL]: {
    id: 'ta',
    locale: 'ta-IN',
    speechRecognitionLang: 'ta-IN',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    regionSummary: 'Tamil Nadu',
    defaultRegionId: 'chennai_north',
    shortBadge: 'த',
  },
  [LANGUAGE_IDS.KANNADA]: {
    id: 'kn',
    locale: 'kn-IN',
    speechRecognitionLang: 'kn-IN',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    regionSummary: 'Karnataka',
    defaultRegionId: 'bengaluru_south',
    shortBadge: 'ಕ',
  },
  [LANGUAGE_IDS.MALAYALAM]: {
    id: 'ml',
    locale: 'ml-IN',
    speechRecognitionLang: 'ml-IN',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    regionSummary: 'Kerala',
    defaultRegionId: 'central_kerala',
    shortBadge: 'മ',
  },
};

export const SUPPORTED_LANGUAGES = [
  LANGUAGE_CONFIGS[LANGUAGE_IDS.ENGLISH],
  LANGUAGE_CONFIGS[LANGUAGE_IDS.TELUGU],
  LANGUAGE_CONFIGS[LANGUAGE_IDS.TAMIL],
  LANGUAGE_CONFIGS[LANGUAGE_IDS.KANNADA],
  LANGUAGE_CONFIGS[LANGUAGE_IDS.MALAYALAM],
];

export function isValidLanguageId(languageId) {
  return Boolean(languageId && LANGUAGE_CONFIGS[languageId]);
}

export function normalizeLanguageId(languageId) {
  if (typeof languageId !== 'string') return DEFAULT_LANGUAGE;
  const trimmed = languageId.trim().toLowerCase();
  if (LANGUAGE_CONFIGS[trimmed]) return trimmed;

  const prefix = trimmed.split('-')[0];
  if (LANGUAGE_CONFIGS[prefix]) return prefix;
  return DEFAULT_LANGUAGE;
}

export function getLanguageConfig(languageId) {
  const normalized = normalizeLanguageId(languageId);
  return LANGUAGE_CONFIGS[normalized] || LANGUAGE_CONFIGS[DEFAULT_LANGUAGE];
}

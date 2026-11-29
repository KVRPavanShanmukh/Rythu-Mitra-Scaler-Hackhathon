/**
 * Speech Recognition Configuration for Rythu Mitra.
 *
 * Maps selected language IDs to browser Web Speech API BCP-47 locales (`lang`).
 * Important transparency rule:
 * Web Speech API supports language/locale codes (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`),
 * NOT district-specific accent models. Regional vocabulary normalization is handled separately
 * in `src/services/i18n/regionalVocabulary.js`.
 */

import { getLanguageConfig } from '../i18n/languageConfig.js';
import { getTranslations } from '../i18n/translations.js';

export const LOW_CONFIDENCE_THRESHOLD = 0.45;
export const CLICK_DEBOUNCE_MS = 250;

export function getSpeechRecognitionConfig(languageId) {
  const langConfig = getLanguageConfig(languageId);
  return {
    languageId: langConfig.id,
    recognitionLang: langConfig.speechRecognitionLang,
    locale: langConfig.locale,
    nativeName: langConfig.nativeName,
    continuous: true,
    interimResults: true,
    supportsDistrictAccents: false,
  };
}

export function getSpeechMessages(languageId) {
  const t = getTranslations(languageId);
  return t.mic;
}

export function mapSpeechError(errorCode, languageId = 'en') {
  const errors = getSpeechMessages(languageId).errors;
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return errors.PERMISSION_DENIED;
    case 'no-speech':
      return errors.NO_SPEECH;
    case 'audio-capture':
      return errors.MIC_BUSY;
    case 'language-not-supported':
      return errors.LOCALE_UNSUPPORTED;
    default:
      return errors.RECOGNITION_ERROR;
  }
}

/**
 * Language-Strict Browser Web Speech Synthesis Fallback Provider.
 *
 * CRITICAL HONESTY & ACCURACY RULES:
 * - Only matches voices belonging to the user's selected language (`en`, `te`, `ta`, `kn`, `ml`).
 * - NEVER silently falls back to an English voice when the user selected Telugu, Tamil, Kannada, or Malayalam.
 * - Reports explicit localized notices when neural TTS is unavailable or no matching browser voice exists.
 */

import { getLanguageConfig, normalizeLanguageId } from '../i18n/languageConfig.js';
import { getTranslations } from '../i18n/translations.js';
import { getVoiceProfile } from './voiceRegistry.js';

export function getBrowserTtsMessages(languageId = 'en') {
  const cfg = getLanguageConfig(languageId);
  const t = getTranslations(cfg.id);
  return {
    UNSUPPORTED: t.tts.UNSUPPORTED,
    NO_REGIONAL_VOICE: t.tts.NO_REGIONAL_VOICE(cfg.nativeName),
    FALLBACK_NOTICE: t.tts.FALLBACK_NOTICE(cfg.nativeName),
    AUTOPLAY_BLOCKED: t.tts.AUTOPLAY_BLOCKED,
    PLAYBACK_FAILED: t.tts.PLAYBACK_FAILED,
  };
}

// Legacy Telugu export preserved cleanly
export const BROWSER_TTS_MESSAGES = getBrowserTtsMessages('te');

const FEMALE_VOICE_HINTS =
  /\b(female|woman|neerja|shruti|pallavi|sapna|sobhana|heera|kalpana|veena|lekha|priya|aditi|raveena)\b/i;
const MALE_VOICE_HINTS =
  /\b(male|man|gagan|midhun|prabhat|mohan|valluvar|ravi|hemant|rishab|samarth)\b/i;

function matchesExpectedGenderOrNeutral(voice, preferredGender) {
  const voiceGender = typeof voice.gender === 'string' ? voice.gender.toLowerCase() : '';
  const name = voice.name || '';
  const targetGender = (preferredGender || '').toLowerCase();

  if (targetGender === 'male') {
    if (voiceGender === 'female') return false;
    if (FEMALE_VOICE_HINTS.test(name) && !MALE_VOICE_HINTS.test(name)) {
      return false;
    }
    return true;
  }

  if (targetGender === 'female') {
    if (voiceGender === 'male') return false;
    if (MALE_VOICE_HINTS.test(name) && !FEMALE_VOICE_HINTS.test(name)) {
      return false;
    }
    return true;
  }

  return true;
}

export function selectBestVoiceForLanguage(voices, languageId = 'en') {
  if (!voices || voices.length === 0) return null;
  const lang = normalizeLanguageId(languageId);
  const profile = getVoiceProfile(lang);
  const browserCfg = profile.providers.browser;
  const prefix = browserCfg.localePrefix;
  const targetLocale = profile.locale.toLowerCase();
  const preferredGender = browserCfg.preferredGender || 'Female';
  const nameHints = browserCfg.preferredNameHints || [];

  // 1. Strict language match — never fall back to another language (e.g. English)
  const matchingVoices = voices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith(prefix)
  );
  if (matchingVoices.length === 0) {
    return null;
  }

  // 2. Reject voices whose gender is known to oppose the configured primary gender
  const genderCompatible = matchingVoices.filter((v) =>
    matchesExpectedGenderOrNeutral(v, preferredGender)
  );
  if (genderCompatible.length === 0) {
    return null;
  }

  // 3. Prefer exact `*-IN` locale inside the compatible pool
  const exactLocale = genderCompatible.filter(
    (v) => (v.lang || '').toLowerCase() === targetLocale
  );
  const pool = exactLocale.length > 0 ? exactLocale : genderCompatible;

  // 4. Prioritize exact primary-name hints (`neerja`, `shruti`, `pallavi`, `gagan`, `midhun`)
  const exactPrimaryMatch = pool.find((v) =>
    nameHints.some((hint) => (v.name || '').toLowerCase().includes(hint))
  );
  if (exactPrimaryMatch) {
    return exactPrimaryMatch;
  }

  // 5. Next prefer natural/online/google voices of matching gender or neutral system voices
  const preferredGenderPattern =
    preferredGender === 'Male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
  const genderMatched = pool.find(
    (v) =>
      (typeof v.gender === 'string' &&
        v.gender.toLowerCase() === preferredGender.toLowerCase()) ||
      preferredGenderPattern.test(v.name || '')
  );
  if (genderMatched) {
    return genderMatched;
  }

  const qualityNeutral = pool.find((v) =>
    /(natural|google|online)/i.test(v.name || '')
  );
  return qualityNeutral || pool[0];
}

export function selectBestTeluguVoice(voices) {
  return selectBestVoiceForLanguage(voices, 'te');
}

export function createBrowserTtsProvider() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  let activeUtterance = null;
  let cachedVoices = [];

  const refreshVoices = () => {
    if (!isSupported) return [];
    const available = window.speechSynthesis.getVoices() || [];
    if (available.length > 0) {
      cachedVoices = available;
    }
    return cachedVoices;
  };

  const detachUtterance = (utterance) => {
    if (!utterance) return;
    utterance.onstart = null;
    utterance.onend = null;
    utterance.onerror = null;
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
  };

  const stop = () => {
    detachUtterance(activeUtterance);
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
  };

  const speakSegment = (segment, { languageId = 'en', onStart, onEnd, onError }) => {
    const lang = normalizeLanguageId(languageId);
    const msgs = getBrowserTtsMessages(lang);
    const profile = getVoiceProfile(lang);

    if (!isSupported) {
      onError?.(msgs.UNSUPPORTED);
      return;
    }

    const voices = refreshVoices();
    const chosenVoice = selectBestVoiceForLanguage(voices, lang);

    // Strictly refuse to silently speak English when a regional language was requested
    if (voices.length > 0 && !chosenVoice) {
      onError?.(msgs.NO_REGIONAL_VOICE);
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(segment.text);
    utterance.lang = chosenVoice?.lang || profile.locale;
    utterance.rate = segment.browserRate || 0.94;
    utterance.pitch = segment.browserPitch || 1.0;

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      detachUtterance(utterance);
      onEnd?.();
    };

    utterance.onerror = (event) => {
      detachUtterance(utterance);
      if (event?.error === 'interrupted' || event?.error === 'canceled') {
        return;
      }
      if (event?.error === 'not-allowed') {
        onError?.(msgs.AUTOPLAY_BLOCKED);
      } else if (
        event?.error === 'language-unavailable' ||
        event?.error === 'voice-unavailable'
      ) {
        onError?.(msgs.NO_REGIONAL_VOICE);
      } else {
        onError?.(msgs.PLAYBACK_FAILED);
      }
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  return {
    id: 'browser',
    isSupported,
    refreshVoices,
    speakSegment,
    stop,
  };
}

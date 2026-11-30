/**
 * Language-Independent Expressive Speaking Styles & Communication Intentions for Rythu Mitra.
 *
 * Supports all 9 conversational speaking intentions:
 * - GREETING
 * - FRIENDLY
 * - EMPATHETIC
 * - REASSURING
 * - CURIOUS
 * - INFORMATIVE
 * - CAUTIOUS
 * - ENCOURAGING
 * - URGENT
 *
 * Consistency & Provider Safety Boundaries:
 * - `msedge-tts` applies gentle response-wide prosody (`rate` 0.91..0.98, `pitch` -2Hz..+2Hz)
 *   so Female voices stay clearly Female and Male voices stay clearly Male without jitter.
 * - `sarvam` maps subtle conversational `pace` (`0.91..0.98`) without synthetic pitch distortion.
 * - `google` Chirp 3 HD does NOT support SSML or speaking-rate/pitch overrides, so those controls
 *   are skipped automatically when invoking Google Chirp 3 HD.
 */

export const SPEECH_STYLES = {
  GREETING: 'GREETING',
  FRIENDLY: 'FRIENDLY',
  EMPATHETIC: 'EMPATHETIC',
  REASSURING: 'REASSURING',
  ENCOURAGING: 'ENCOURAGING',
  CURIOUS: 'CURIOUS',
  CAUTIOUS: 'CAUTIOUS',
  INFORMATIVE: 'INFORMATIVE',
  URGENT: 'URGENT',
};

export const STYLE_PROSODY_PROFILES = {
  [SPEECH_STYLES.GREETING]: {
    neuralRate: 0.96,
    neuralPitchHz: 1,
    sarvamPace: 0.98,
    browserRate: 0.96,
    browserPitch: 1.01,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.FRIENDLY]: {
    neuralRate: 0.96,
    neuralPitchHz: 1,
    sarvamPace: 0.98,
    browserRate: 0.96,
    browserPitch: 1.01,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.EMPATHETIC]: {
    neuralRate: 0.92,
    neuralPitchHz: -1,
    sarvamPace: 0.93,
    browserRate: 0.92,
    browserPitch: 0.99,
    defaultPauseMs: 280,
  },
  [SPEECH_STYLES.REASSURING]: {
    neuralRate: 0.94,
    neuralPitchHz: 0,
    sarvamPace: 0.95,
    browserRate: 0.94,
    browserPitch: 1.0,
    defaultPauseMs: 250,
  },
  [SPEECH_STYLES.ENCOURAGING]: {
    neuralRate: 0.97,
    neuralPitchHz: 1,
    sarvamPace: 0.99,
    browserRate: 0.97,
    browserPitch: 1.01,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.CURIOUS]: {
    neuralRate: 0.96,
    neuralPitchHz: 2,
    sarvamPace: 0.98,
    browserRate: 0.96,
    browserPitch: 1.02,
    defaultPauseMs: 230,
  },
  [SPEECH_STYLES.CAUTIOUS]: {
    neuralRate: 0.92,
    neuralPitchHz: -1,
    sarvamPace: 0.93,
    browserRate: 0.92,
    browserPitch: 0.99,
    defaultPauseMs: 270,
  },
  [SPEECH_STYLES.INFORMATIVE]: {
    neuralRate: 0.95,
    neuralPitchHz: 0,
    sarvamPace: 0.96,
    browserRate: 0.95,
    browserPitch: 1.0,
    defaultPauseMs: 240,
  },
  [SPEECH_STYLES.URGENT]: {
    neuralRate: 0.97,
    neuralPitchHz: 0,
    sarvamPace: 1.0,
    browserRate: 0.97,
    browserPitch: 1.0,
    defaultPauseMs: 180,
  },
};

export function getStyleProfile(style) {
  return (
    STYLE_PROSODY_PROFILES[style] || STYLE_PROSODY_PROFILES[SPEECH_STYLES.FRIENDLY]
  );
}

const GREETING_CUES =
  /^(hello|hi\b|welcome|నమస్కారం|వందనాలు|வணக்கம்|நல்வரவு|ನಮಸ್ಕಾರ|ಸ್ವಾಗತ|നമസ്കാരം|സ്വാഗതം)/i;
const URGENT_CUES =
  /(వెంటనే|తక్షణమే|ఆలస్యం చేయవద్దు|immediately|urgent|within 48 hours|right away|உடனடியாக|உடனே|ತಕ್ಷಣ|ಉಡನೆ|ഉടൻ|വേഗം)/i;
const EMPATHY_CUES =
  /(అయ్యో|బాధగా|ఇబ్బందిగా|కంగారు పడకండి|sorry|sad|hard|tough|difficult|வருத்தமாக|கஷ்டம்|அய்யோ|கவலைப்படாதீர்கள்|ದುಃಖ|ಕಷ್ಟ|ಅಯ್ಯೋ|ಚಿಂತಿಸಬೇಡಿ|വിഷമം|സങ്കടം|അയ്യോ|വിഷമിക്കേണ്ട)/i;
const CAUTION_CUES =
  /(గమనిక|అధికారి|నిర్ధారణ|జాగ్రత్త|మోతాదు|caution|careful|officer|exact dose|do not spray|கவனம்|அதிகாரி|எச்சரிக்கை|அளவு|ಎಚ್ಚರ|ಅಧಿಕಾರಿ|ಜಾಗರೂಕತೆ|ಪ್ರಮಾಣ|ശ്രദ്ധിക്കുക|ഉദ്യോഗസ്ഥൻ|ജാഗ്രത)/i;
const REASSURANCE_CUES =
  /(రైతు సేవా కేంద్ర|తెరపై|screen|portal|rsk|krishi|உழவர்|திரையில்|ರೈತ ಸಂಪರ್ಕ|ಪರದೆ|കൃഷിഭവൻ|സ്ക്രീനിൽ)/i;
const COMPLETION_CUES =
  /(విజయవంతంగా సేవ్|ధన్యవాదాలు|saved|thank you|சேமிக்கப்பட்டது|நன்றி|ಉಳಿಸಲಾಗಿದೆ|ಧನ್ಯವಾದ|സേവ് ചെയ്തു|നന്ദಿ)/i;

/**
 * Classifies one consistent primary speaking style for the entire response.
 */
export function classifySpeechStyle({
  intent = 'GENERAL_AGRICULTURE',
  voiceText = '',
  isConversationComplete = false,
  isFinalGuidance = false,
} = {}) {
  const text = (voiceText || '').trim();

  if (isConversationComplete || COMPLETION_CUES.test(text)) {
    return SPEECH_STYLES.ENCOURAGING;
  }

  if (URGENT_CUES.test(text) && !CAUTION_CUES.test(text)) {
    return SPEECH_STYLES.URGENT;
  }

  if (EMPATHY_CUES.test(text)) {
    return SPEECH_STYLES.EMPATHETIC;
  }

  if (GREETING_CUES.test(text) && text.length < 140) {
    return SPEECH_STYLES.GREETING;
  }

  if (intent === 'CROP_DISEASE') {
    if (CAUTION_CUES.test(text)) {
      return SPEECH_STYLES.CAUTIOUS;
    }
    return text.includes('?') ? SPEECH_STYLES.CURIOUS : SPEECH_STYLES.CAUTIOUS;
  }

  if (intent === 'CROP_LOSS_COMPENSATION' || intent === 'GOVERNMENT_SCHEMES') {
    if (URGENT_CUES.test(text)) {
      return SPEECH_STYLES.URGENT;
    }
    if (isFinalGuidance || REASSURANCE_CUES.test(text)) {
      return SPEECH_STYLES.REASSURING;
    }
    if (text.includes('?')) {
      return SPEECH_STYLES.CURIOUS;
    }
    return SPEECH_STYLES.INFORMATIVE;
  }

  if (CAUTION_CUES.test(text)) {
    return SPEECH_STYLES.CAUTIOUS;
  }

  if (text.includes('?')) {
    return SPEECH_STYLES.CURIOUS;
  }

  return SPEECH_STYLES.FRIENDLY;
}

/**
 * Resolves uniform prosody for a response segment without altering speaker pitch,
 * gender timbre, or speaking rate between consecutive sentences of the same turn.
 */
export function resolveSegmentProsody(baseStyle, _sentenceText, isLastSegment) {
  const resolvedStyle = STYLE_PROSODY_PROFILES[baseStyle]
    ? baseStyle
    : SPEECH_STYLES.FRIENDLY;
  const profile = getStyleProfile(resolvedStyle);
  const formattedPitch = `${profile.neuralPitchHz >= 0 ? '+' : ''}${profile.neuralPitchHz}Hz`;

  return {
    style: resolvedStyle,
    neuralRate: profile.neuralRate,
    neuralPitch: formattedPitch,
    sarvamPace: profile.sarvamPace,
    browserRate: profile.browserRate,
    browserPitch: profile.browserPitch,
    pauseAfterMs: isLastSegment ? 0 : profile.defaultPauseMs,
  };
}

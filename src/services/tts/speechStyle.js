/**
 * Language-Independent Expressive Speaking Styles for Rythu Mitra.
 *
 * Maps high-level speaking styles (`EMPATHETIC`, `FRIENDLY`, `CURIOUS`, `REASSURING`,
 * `CAUTIOUS`, `ENCOURAGING`) to verified SSML `<prosody>` parameters (`rate`, `pitch`,
 * inter-sentence pauses) across English, Telugu, Tamil, Kannada, and Malayalam.
 */

export const SPEECH_STYLES = {
  EMPATHETIC: 'EMPATHETIC',
  FRIENDLY: 'FRIENDLY',
  CURIOUS: 'CURIOUS',
  REASSURING: 'REASSURING',
  CAUTIOUS: 'CAUTIOUS',
  ENCOURAGING: 'ENCOURAGING',
};

export const STYLE_PROSODY_PROFILES = {
  [SPEECH_STYLES.EMPATHETIC]: {
    neuralRate: 0.88,
    neuralPitchHz: -6,
    browserRate: 0.88,
    browserPitch: 0.94,
    defaultPauseMs: 360,
  },
  [SPEECH_STYLES.FRIENDLY]: {
    neuralRate: 0.96,
    neuralPitchHz: 4,
    browserRate: 0.96,
    browserPitch: 1.03,
    defaultPauseMs: 240,
  },
  [SPEECH_STYLES.CURIOUS]: {
    neuralRate: 0.94,
    neuralPitchHz: 6,
    browserRate: 0.95,
    browserPitch: 1.06,
    defaultPauseMs: 280,
  },
  [SPEECH_STYLES.REASSURING]: {
    neuralRate: 0.91,
    neuralPitchHz: -2,
    browserRate: 0.91,
    browserPitch: 0.98,
    defaultPauseMs: 300,
  },
  [SPEECH_STYLES.CAUTIOUS]: {
    neuralRate: 0.89,
    neuralPitchHz: -4,
    browserRate: 0.89,
    browserPitch: 0.95,
    defaultPauseMs: 340,
  },
  [SPEECH_STYLES.ENCOURAGING]: {
    neuralRate: 0.97,
    neuralPitchHz: 5,
    browserRate: 0.97,
    browserPitch: 1.04,
    defaultPauseMs: 240,
  },
};

export function getStyleProfile(style) {
  return STYLE_PROSODY_PROFILES[style] || STYLE_PROSODY_PROFILES[SPEECH_STYLES.FRIENDLY];
}

const EMPATHY_CUES =
  /(అయ్యో|బాధగా|ఇబ్బందిగా|sorry|sad|hard|tough|difficult|வருத்தமாக|கஷ்டம்|அய்யோ|ದುಃಖ|ಕಷ್ಟ|ಅಯ್ಯೋ|വിഷമം|സങ്കടം|അയ്യോ)/i;
const CAUTION_CUES =
  /(గమనిక|అధికారి|నిర్ధారణ|జాగ్రత్త|caution|careful|officer|exact dose|கவனம்|அதிகாரி|எச்சரிக்கை|ಎಚ್ಚರ|ಅಧಿಕಾರಿ|ಜಾಗರೂಕತೆ|ശ്രദ്ധിക്കുക|ഉദ്യോഗസ്ഥൻ|ജാഗ്രത)/i;
const REASSURANCE_CUES =
  /(రైతు సేవా కేంద్ర|తెరపై|screen|portal|rsk|krishi|உழவர்|திரையில்|ರೈತ ಸಂಪರ್ಕ|ಪರದೆ|കൃഷിഭവൻ|സ്ക്രീനിൽ)/i;
const COMPLETION_CUES =
  /(విజయవంతంగా సేవ్|ధన్యవాదాలు|saved|thank you|சேமிக்கப்பட்டது|நன்றி|ಉಳಿಸಲಾಗಿದೆ|ಧನ್ಯವಾದ|സേവ് ചെയ്തു|നന്ദಿ)/i;
const EMPATHETIC_OPENING_CUES =
  /^(అయ్యో|బాధగా|అలానా|oh no|i am sorry|that sounds hard|வருத்தமாக|அய்யோ|ತುಂಬಾ ಕಷ್ಟ|ಅಯ್ಯೋ|വളരെ വിഷമം|അയ്യോ)/i;

/**
 * Classifies the primary speaking style across all 5 languages based on
 * conversation intent, completion status, and spoken phrasing.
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

  if (EMPATHY_CUES.test(text)) {
    return SPEECH_STYLES.EMPATHETIC;
  }

  if (intent === 'CROP_DISEASE') {
    if (CAUTION_CUES.test(text)) {
      return SPEECH_STYLES.CAUTIOUS;
    }
    return text.includes('?') ? SPEECH_STYLES.CURIOUS : SPEECH_STYLES.CAUTIOUS;
  }

  if (intent === 'CROP_LOSS_COMPENSATION' || intent === 'GOVERNMENT_SCHEMES') {
    if (isFinalGuidance || REASSURANCE_CUES.test(text)) {
      return SPEECH_STYLES.REASSURING;
    }
    if (text.includes('?')) {
      return SPEECH_STYLES.CURIOUS;
    }
    return SPEECH_STYLES.EMPATHETIC;
  }

  if (text.includes('?')) {
    return SPEECH_STYLES.CURIOUS;
  }

  return SPEECH_STYLES.FRIENDLY;
}

/**
 * Derives sentence-level prosody (empathetic openings vs rising questions)
 * while maintaining natural conversational rhythm.
 */
export function resolveSegmentProsody(baseStyle, sentenceText, isLastSegment) {
  const isQuestion = /\?\s*$/.test(sentenceText);
  const isEmpatheticAck = EMPATHETIC_OPENING_CUES.test(sentenceText.trim());

  let effectiveStyle = baseStyle;
  if (isEmpatheticAck) {
    effectiveStyle = SPEECH_STYLES.EMPATHETIC;
  } else if (isQuestion && baseStyle !== SPEECH_STYLES.CAUTIOUS) {
    effectiveStyle = SPEECH_STYLES.CURIOUS;
  }

  const profile = getStyleProfile(effectiveStyle);
  const pitchOffset = isQuestion ? profile.neuralPitchHz + 4 : profile.neuralPitchHz;
  const formattedPitch = `${pitchOffset >= 0 ? '+' : ''}${pitchOffset}Hz`;

  let pauseAfterMs = profile.defaultPauseMs;
  if (isLastSegment) {
    pauseAfterMs = 0;
  } else if (isEmpatheticAck) {
    pauseAfterMs = 380;
  } else if (isQuestion) {
    pauseAfterMs = 340;
  }

  return {
    style: effectiveStyle,
    neuralRate: profile.neuralRate,
    neuralPitch: formattedPitch,
    browserRate: profile.browserRate,
    browserPitch: isQuestion
      ? Math.min(1.18, Number((profile.browserPitch + 0.04).toFixed(2)))
      : profile.browserPitch,
    pauseAfterMs,
  };
}

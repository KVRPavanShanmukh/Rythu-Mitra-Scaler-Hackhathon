/**
 * Language-Independent Expressive Speaking Styles for Rythu Mitra.
 *
 * Supports:
 * - FRIENDLY
 * - EMPATHETIC
 * - REASSURING
 * - ENCOURAGING
 * - CURIOUS
 * - CAUTIOUS
 * - INFORMATIVE
 *
 * Provider capability & consistency boundary:
 * `msedge-tts` supports ONE `<prosody rate="..." pitch="..." volume="...">` wrapper per `<voice>`
 * and does NOT support `<mstts:express-as>` emotion tags or `<break>` tags on the Edge ReadAloud socket.
 *
 * To preserve consistent speaker identity, gender timbre, and smooth pacing across every sentence
 * of a response:
 * 1. Speaking rate stays within a narrow, natural conversational band (0.93 to 0.98).
 * 2. Pitch adjustments stay very subtle (-1Hz to +2Hz) so Female voices stay clearly Female
 *    and Male voices stay clearly Male without mid-response speaker drift.
 * 3. Every segment inside the same response inherits identical locked rate & pitch settings,
 *    letting natural punctuation drive clause rhythm and question intonation.
 */

export const SPEECH_STYLES = {
  FRIENDLY: 'FRIENDLY',
  EMPATHETIC: 'EMPATHETIC',
  REASSURING: 'REASSURING',
  ENCOURAGING: 'ENCOURAGING',
  CURIOUS: 'CURIOUS',
  CAUTIOUS: 'CAUTIOUS',
  INFORMATIVE: 'INFORMATIVE',
};

export const STYLE_PROSODY_PROFILES = {
  [SPEECH_STYLES.FRIENDLY]: {
    neuralRate: 0.96,
    neuralPitchHz: 1,
    browserRate: 0.96,
    browserPitch: 1.01,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.EMPATHETIC]: {
    neuralRate: 0.93,
    neuralPitchHz: -1,
    browserRate: 0.93,
    browserPitch: 0.99,
    defaultPauseMs: 260,
  },
  [SPEECH_STYLES.REASSURING]: {
    neuralRate: 0.94,
    neuralPitchHz: 0,
    browserRate: 0.94,
    browserPitch: 1.0,
    defaultPauseMs: 240,
  },
  [SPEECH_STYLES.ENCOURAGING]: {
    neuralRate: 0.97,
    neuralPitchHz: 1,
    browserRate: 0.97,
    browserPitch: 1.01,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.CURIOUS]: {
    neuralRate: 0.96,
    neuralPitchHz: 2,
    browserRate: 0.96,
    browserPitch: 1.02,
    defaultPauseMs: 220,
  },
  [SPEECH_STYLES.CAUTIOUS]: {
    neuralRate: 0.93,
    neuralPitchHz: -1,
    browserRate: 0.93,
    browserPitch: 0.99,
    defaultPauseMs: 260,
  },
  [SPEECH_STYLES.INFORMATIVE]: {
    neuralRate: 0.95,
    neuralPitchHz: 0,
    browserRate: 0.95,
    browserPitch: 1.0,
    defaultPauseMs: 240,
  },
};

export function getStyleProfile(style) {
  return (
    STYLE_PROSODY_PROFILES[style] || STYLE_PROSODY_PROFILES[SPEECH_STYLES.FRIENDLY]
  );
}

const EMPATHY_CUES =
  /(అయ్యో|బాధగా|ఇబ్బందిగా|sorry|sad|hard|tough|difficult|வருத்தமாக|கஷ்டம்|அய்யோ|ದುಃಖ|ಕಷ್ಟ|ಅಯ್ಯೋ|വിഷമം|സങ്കടം|അയ്യോ)/i;
const CAUTION_CUES =
  /(గమనిక|అధికారి|నిర్ధారణ|జాగ్రత్త|caution|careful|officer|exact dose|கவனம்|அதிகாரி|எச்சரிக்கை|ಎಚ್ಚರ|ಅಧಿಕಾರಿ|ಜಾಗರೂಕತೆ|ശ്രദ്ധിക്കുക|ഉദ്യോഗസ്ഥൻ|ജാഗ്രത)/i;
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
    return SPEECH_STYLES.INFORMATIVE;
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
    browserRate: profile.browserRate,
    browserPitch: profile.browserPitch,
    pauseAfterMs: isLastSegment ? 0 : profile.defaultPauseMs,
  };
}

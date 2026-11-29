/**
 * Expressive Speaking Styles for Rythu Mitra Telugu Voice Assistant.
 *
 * Note on provider capabilities:
 * Microsoft `te-IN-ShrutiNeural` supports SSML `<prosody>` controls (`rate`, `pitch`, `volume`)
 * for expressive pacing and intonation, though it does not provide `<mstts:express-as>`
 * emotion style tags for Telugu. Each style maps to verified prosody & pause parameters.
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
    label: 'సానుభూతి స్వరం',
    neuralRate: 0.88,
    neuralPitchHz: -6,
    browserRate: 0.88,
    browserPitch: 0.94,
    defaultPauseMs: 360,
  },
  [SPEECH_STYLES.FRIENDLY]: {
    label: 'స్నేహపూర్వక స్వరం',
    neuralRate: 0.96,
    neuralPitchHz: 4,
    browserRate: 0.96,
    browserPitch: 1.03,
    defaultPauseMs: 240,
  },
  [SPEECH_STYLES.CURIOUS]: {
    label: 'ఆసక్తికర ప్రశ్న స్వరం',
    neuralRate: 0.94,
    neuralPitchHz: 6,
    browserRate: 0.95,
    browserPitch: 1.06,
    defaultPauseMs: 280,
  },
  [SPEECH_STYLES.REASSURING]: {
    label: 'ధైర్యం ఇచ్చే స్వరం',
    neuralRate: 0.91,
    neuralPitchHz: -2,
    browserRate: 0.91,
    browserPitch: 0.98,
    defaultPauseMs: 300,
  },
  [SPEECH_STYLES.CAUTIOUS]: {
    label: 'జాగ్రత్త సూచన స్వరం',
    neuralRate: 0.89,
    neuralPitchHz: -4,
    browserRate: 0.89,
    browserPitch: 0.95,
    defaultPauseMs: 340,
  },
  [SPEECH_STYLES.ENCOURAGING]: {
    label: 'ప్రోత్సాహకర స్వరం',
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

/**
 * Classifies the primary speaking style for an assistant turn based on
 * conversation intent, completion status, and message content.
 */
export function classifySpeechStyle({
  intent = 'GENERAL_AGRICULTURE',
  voiceText = '',
  isConversationComplete = false,
  isFinalGuidance = false,
} = {}) {
  const text = (voiceText || '').trim();

  if (isConversationComplete || /విజయవంతంగా సేవ్|ధన్యవాదాలు/.test(text)) {
    return SPEECH_STYLES.ENCOURAGING;
  }

  if (/అయ్యో|బాధగా|ఇబ్బందిగా/.test(text)) {
    return SPEECH_STYLES.EMPATHETIC;
  }

  if (intent === 'CROP_DISEASE') {
    if (/గమనిక|అధికారి|నిర్ధారణ|జాగ్రత్త/.test(text)) {
      return SPEECH_STYLES.CAUTIOUS;
    }
    return text.includes('?') ? SPEECH_STYLES.CURIOUS : SPEECH_STYLES.CAUTIOUS;
  }

  if (intent === 'CROP_LOSS_COMPENSATION' || intent === 'GOVERNMENT_SCHEMES') {
    if (isFinalGuidance || /రైతు సేవా కేంద్ర|తెరపై/.test(text)) {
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
 * Derives sentence-level prosody (handling empathetic openings vs rising questions)
 * while keeping rhythm comfortable and avoiding jarring random pitch jumps.
 */
export function resolveSegmentProsody(baseStyle, sentenceText, isLastSegment) {
  const isQuestion = /\?\s*$/.test(sentenceText);
  const isEmpatheticAck = /^(అయ్యో|బాధగా|అలానా)/.test(sentenceText);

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

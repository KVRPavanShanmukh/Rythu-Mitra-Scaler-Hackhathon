import { useCallback, useEffect, useRef, useState } from 'react';

export const LOW_CONFIDENCE_THRESHOLD = 0.45;
export const CLICK_DEBOUNCE_MS = 250;

export const SPEECH_ERRORS = {
  PERMISSION_DENIED:
    'మైక్రోఫోన్ అనుమతి ఇవ్వండి. మీ బ్రౌజర్ సెట్టింగ్స్లో అనుమతించండి.',
  NO_SPEECH: 'మీ మాటలు వినిపించలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  UNCLEAR_SPEECH:
    'శబ్దం వల్ల మాట స్పష్టంగా అర్థం కాలేదు. నిశ్శబ్దంగా ఉన్న చోట నుండి మళ్లీ ప్రయత్నించండి.',
  UNSUPPORTED:
    'మీ బ్రౌజర్లో వాయిస్ సపోర్ట్ అందుబాటులో లేదు. దయచేసి టైప్ చేసి పంపండి.',
  MIC_BUSY:
    'మైక్రోఫోన్ ప్రస్తుతం ఉపయోగంలో ఉంది. కొద్దిసేపటి తర్వాత ప్రయత్నించండి.',
  RECOGNITION_ERROR: 'వాయిస్ గుర్తించడంలో సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.',
};

export const SPEECH_WARNINGS = {
  LOW_CONFIDENCE:
    'చుట్టుపక్కల శబ్దం వల్ల కొన్ని మాటలు స్పష్టంగా లేకపోవచ్చు. కింద ఉన్న వాక్యాన్ని సరిచూసి అవసరమైతే మార్చండి.',
};

export function mapSpeechError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return SPEECH_ERRORS.PERMISSION_DENIED;
    case 'no-speech':
      return SPEECH_ERRORS.NO_SPEECH;
    case 'audio-capture':
      return SPEECH_ERRORS.MIC_BUSY;
    default:
      return SPEECH_ERRORS.RECOGNITION_ERROR;
  }
}

/**
 * Browser Web Speech API hook (`lang = 'te-IN'`, `continuous = true`, `interimResults = true`).
 * Keeps listening continuously across speaker pauses (auto-restarting seamlessly if the browser
 * ends on silence) until the user explicitly stops, confirms & accepts, or resets.
 */
export function useSpeechRecognition() {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [confidenceWarning, setConfidenceWarning] = useState(null);

  const recognitionRef = useRef(null);
  const isMountedRef = useRef(true);
  const activeRunIdRef = useRef(0);
  const shouldKeepListeningRef = useRef(false);
  const restartTimerRef = useRef(null);
  const baseTextRef = useRef('');
  const sessionFinalRef = useRef('');
  const lastSeedRef = useRef('');
  const hasFinalResultRef = useRef(false);
  const hasErrorRef = useRef(false);
  const lastActionAtRef = useRef(0);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const detachAndClearRecognition = useCallback((instance) => {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onnomatch = null;
    instance.onerror = null;
    instance.onend = null;
    if (recognitionRef.current === instance) {
      recognitionRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    const now = Date.now();
    if (now - lastActionAtRef.current < 120) return;
    lastActionAtRef.current = now;

    shouldKeepListeningRef.current = false;
    clearRestartTimer();

    const active = recognitionRef.current;
    if (active) {
      try {
        active.stop();
      } catch {
        // Ignore stop errors if recognition has already stopped
      }
    }
    if (isMountedRef.current) {
      setIsListening(false);
    }
  }, [clearRestartTimer]);

  const clearError = useCallback(() => {
    if (isMountedRef.current) {
      setError(null);
      setConfidenceWarning(null);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    shouldKeepListeningRef.current = false;
    clearRestartTimer();
    const active = recognitionRef.current;
    if (active) {
      detachAndClearRecognition(active);
      try {
        active.abort();
      } catch {
        // Ignore abort errors
      }
    }
    baseTextRef.current = '';
    sessionFinalRef.current = '';
    lastSeedRef.current = '';
    hasFinalResultRef.current = false;
    hasErrorRef.current = false;
    if (isMountedRef.current) {
      setIsListening(false);
      setInterimTranscript('');
      setTranscript('');
      setConfidenceWarning(null);
    }
  }, [clearRestartTimer, detachAndClearRecognition]);

  const launchRecognitionInstance = useCallback(
    (runId) => {
      if (
        !SpeechRecognitionAPI ||
        !isMountedRef.current ||
        !shouldKeepListeningRef.current ||
        activeRunIdRef.current !== runId
      ) {
        return false;
      }

      if (recognitionRef.current) {
        return false;
      }

      sessionFinalRef.current = '';

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'te-IN';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          let finalJoined = '';
          let interimJoined = '';
          let lowestFinalConfidence = 1;

          for (let i = 0; i < event.results.length; i += 1) {
            const result = event.results[i];
            const alt = result[0];
            const textSegment = (alt?.transcript || '').trim();
            if (!textSegment) continue;

            if (result.isFinal) {
              finalJoined += `${textSegment} `;
              if (
                typeof alt?.confidence === 'number' &&
                alt.confidence > 0 &&
                alt.confidence < lowestFinalConfidence
              ) {
                lowestFinalConfidence = alt.confidence;
              }
            } else {
              interimJoined += `${textSegment} `;
            }
          }

          const cleanInterim = interimJoined.replace(/\s+/g, ' ').trim();
          setInterimTranscript(cleanInterim);

          const cleanFinal = finalJoined.replace(/\s+/g, ' ').trim();
          if (cleanFinal) {
            sessionFinalRef.current = cleanFinal;
            hasFinalResultRef.current = true;
            const confirmedCombined = [baseTextRef.current, cleanFinal]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            setTranscript(confirmedCombined);

            if (lowestFinalConfidence < LOW_CONFIDENCE_THRESHOLD) {
              setConfidenceWarning(SPEECH_WARNINGS.LOW_CONFIDENCE);
            }
          }
        };

        recognition.onnomatch = () => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;
          if (!shouldKeepListeningRef.current) {
            hasErrorRef.current = true;
            setError(SPEECH_ERRORS.UNCLEAR_SPEECH);
          }
        };

        recognition.onerror = (event) => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          // Ignore transient no-speech timeouts while keeping continuous recording alive
          if (event.error === 'no-speech' && shouldKeepListeningRef.current) {
            detachAndClearRecognition(recognition);
            return;
          }

          if (event.error !== 'aborted') {
            shouldKeepListeningRef.current = false;
            clearRestartTimer();
            hasErrorRef.current = true;
            setError(mapSpeechError(event.error));
          }
          setIsListening(false);
          setInterimTranscript('');
          detachAndClearRecognition(recognition);
        };

        recognition.onend = () => {
          detachAndClearRecognition(recognition);
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          // Commit finalized words from this cycle before any restart
          if (sessionFinalRef.current) {
            baseTextRef.current = [baseTextRef.current, sessionFinalRef.current]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            sessionFinalRef.current = '';
          }

          setInterimTranscript('');

          // Keep recording continuously across browser silence timeouts until user stops or accepts
          if (shouldKeepListeningRef.current) {
            clearRestartTimer();
            restartTimerRef.current = setTimeout(() => {
              restartTimerRef.current = null;
              launchRecognitionInstance(runId);
            }, 120);
            return;
          }

          setIsListening(false);

          if (
            !hasFinalResultRef.current &&
            !hasErrorRef.current &&
            !baseTextRef.current
          ) {
            setError(SPEECH_ERRORS.UNCLEAR_SPEECH);
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch (err) {
        shouldKeepListeningRef.current = false;
        clearRestartTimer();
        detachAndClearRecognition(recognitionRef.current);
        if (err?.name === 'InvalidStateError' || err?.name === 'NotReadableError') {
          setError(SPEECH_ERRORS.MIC_BUSY);
        } else {
          setError(SPEECH_ERRORS.RECOGNITION_ERROR);
        }
        setIsListening(false);
        return false;
      }
    },
    [SpeechRecognitionAPI, clearRestartTimer, detachAndClearRecognition]
  );

  const startListening = useCallback(
    (seedText = '') => {
      const now = Date.now();
      if (now - lastActionAtRef.current < CLICK_DEBOUNCE_MS) {
        return false;
      }
      lastActionAtRef.current = now;

      if (!SpeechRecognitionAPI) {
        setError(SPEECH_ERRORS.UNSUPPORTED);
        return false;
      }

      if (recognitionRef.current || shouldKeepListeningRef.current) {
        setError(SPEECH_ERRORS.MIC_BUSY);
        return false;
      }

      const cleanSeed = typeof seedText === 'string' ? seedText.trim() : '';
      lastSeedRef.current = cleanSeed;
      baseTextRef.current = cleanSeed;
      sessionFinalRef.current = '';
      hasFinalResultRef.current = Boolean(cleanSeed);
      hasErrorRef.current = false;
      shouldKeepListeningRef.current = true;

      setError(null);
      setConfidenceWarning(null);
      setInterimTranscript('');
      setTranscript(cleanSeed);

      const runId = activeRunIdRef.current + 1;
      activeRunIdRef.current = runId;

      return launchRecognitionInstance(runId);
    },
    [SpeechRecognitionAPI, launchRecognitionInstance]
  );

  const retryListening = useCallback(() => {
    lastActionAtRef.current = 0;
    shouldKeepListeningRef.current = false;
    clearRestartTimer();
    setError(null);
    setConfidenceWarning(null);
    return startListening(lastSeedRef.current);
  }, [clearRestartTimer, startListening]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      shouldKeepListeningRef.current = false;
      clearRestartTimer();
      activeRunIdRef.current += 1;
      const active = recognitionRef.current;
      if (active) {
        detachAndClearRecognition(active);
        try {
          active.abort();
        } catch {
          // Ignore unmount abort errors
        }
      }
    };
  }, [clearRestartTimer, detachAndClearRecognition]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    transcript,
    setTranscript,
    error,
    confidenceWarning,
    clearError,
    resetTranscript,
    startListening,
    stopListening,
    retryListening,
  };
}

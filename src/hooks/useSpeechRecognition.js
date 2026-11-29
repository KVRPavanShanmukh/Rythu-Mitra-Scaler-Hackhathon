import { useCallback, useEffect, useRef, useState } from 'react';

export const SPEECH_ERRORS = {
  PERMISSION_DENIED:
    'మైక్రోఫోన్ అనుమతి ఇవ్వండి. మీ బ్రౌజర్ సెట్టింగ్స్లో అనుమతించండి.',
  NO_SPEECH: 'మీ మాటలు వినిపించలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  UNSUPPORTED:
    'మీ బ్రౌజర్లో వాయిస్ సపోర్ట్ అందుబాటులో లేదు. దయచేసి టైప్ చేసి పంపండి.',
  MIC_BUSY:
    'మైక్రోఫోన్ ప్రస్తుతం ఉపయోగంలో ఉంది. కొద్దిసేపటి తర్వాత ప్రయత్నించండి.',
  RECOGNITION_ERROR: 'వాయిస్ గుర్తించడంలో సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.',
};

function mapSpeechError(errorCode) {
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
 * Browser Web Speech API hook configured for Telugu (`te-IN`) with
 * `continuous: false` and `interimResults: true`.
 * Exposes `interimTranscript` separately from confirmed `transcript` (final results only)
 * and never auto-submits messages.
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

  const recognitionRef = useRef(null);
  const isMountedRef = useRef(true);
  const activeRunIdRef = useRef(0);
  const baseTextRef = useRef('');
  const lastSeedRef = useRef('');
  const hasFinalResultRef = useRef(false);

  const detachAndClearRecognition = useCallback((instance) => {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
    if (recognitionRef.current === instance) {
      recognitionRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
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
  }, []);

  const clearError = useCallback(() => {
    if (isMountedRef.current) {
      setError(null);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    baseTextRef.current = '';
    lastSeedRef.current = '';
    hasFinalResultRef.current = false;
    if (isMountedRef.current) {
      setInterimTranscript('');
      setTranscript('');
    }
  }, []);

  const startListening = useCallback(
    (seedText = '') => {
      if (!SpeechRecognitionAPI) {
        setError(SPEECH_ERRORS.UNSUPPORTED);
        return false;
      }

      // Prevent launching multiple simultaneous recognition instances
      if (recognitionRef.current) {
        setError(SPEECH_ERRORS.MIC_BUSY);
        return false;
      }

      const cleanSeed = typeof seedText === 'string' ? seedText.trim() : '';
      lastSeedRef.current = cleanSeed;
      baseTextRef.current = cleanSeed;
      hasFinalResultRef.current = false;

      setError(null);
      setInterimTranscript('');
      setTranscript(cleanSeed);

      const runId = activeRunIdRef.current + 1;
      activeRunIdRef.current = runId;

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'te-IN';
        recognition.continuous = false;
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

          for (let i = 0; i < event.results.length; i += 1) {
            const result = event.results[i];
            const textSegment = result[0]?.transcript || '';
            if (result.isFinal) {
              finalJoined += `${textSegment} `;
            } else {
              interimJoined += `${textSegment} `;
            }
          }

          const cleanInterim = interimJoined.replace(/\s+/g, ' ').trim();
          setInterimTranscript(cleanInterim);

          const cleanFinal = finalJoined.replace(/\s+/g, ' ').trim();
          if (cleanFinal) {
            hasFinalResultRef.current = true;
            const confirmedCombined = [baseTextRef.current, cleanFinal]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            setTranscript(confirmedCombined);
          }
        };

        recognition.onerror = (event) => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          if (event.error !== 'aborted') {
            setError(mapSpeechError(event.error));
          }
          setIsListening(false);
          setInterimTranscript('');
          detachAndClearRecognition(recognition);
        };

        recognition.onend = () => {
          detachAndClearRecognition(recognition);
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          setIsListening(false);
          setInterimTranscript('');
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch (err) {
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
    [SpeechRecognitionAPI, detachAndClearRecognition]
  );

  const retryListening = useCallback(() => {
    setError(null);
    return startListening(lastSeedRef.current);
  }, [startListening]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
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
  }, [detachAndClearRecognition]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    transcript,
    setTranscript,
    error,
    clearError,
    resetTranscript,
    startListening,
    stopListening,
    retryListening,
  };
}

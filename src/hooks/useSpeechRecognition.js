import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Hook wrapping the browser Web Speech API (SpeechRecognition) configured for Telugu (te-IN).
 */
export function useSpeechRecognition() {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const onResultCallbackRef = useRef(null);
  const finalTranscriptRef = useRef('');
  const latestTranscriptRef = useRef('');

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition has already ended
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onFinalResult) => {
      if (!SpeechRecognitionAPI) {
        setError('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి టైప్ చేయండి.');
        return false;
      }

      setError(null);
      setInterimTranscript('');
      finalTranscriptRef.current = '';
      latestTranscriptRef.current = '';
      onResultCallbackRef.current = onFinalResult;

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'te-IN';
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let interim = '';
          let finalText = '';

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalText += transcript;
            } else {
              interim += transcript;
            }
          }

          if (finalText) {
            finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalText}`.trim();
          }

          const combined = `${finalTranscriptRef.current} ${interim}`.trim();
          latestTranscriptRef.current = combined;
          setInterimTranscript(combined);
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setError('మైక్రోఫోన్ అనుమతి ఇవ్వండి లేదా కింద టైప్ చేయండి.');
          } else if (event.error === 'no-speech') {
            setError('మాట వినిపించలేదు. మళ్లీ ప్రయత్నించండి.');
          } else if (event.error !== 'aborted') {
            setError('వాయిస్ గుర్తించడంలో సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.');
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          const completedText = (
            finalTranscriptRef.current || latestTranscriptRef.current
          ).trim();
          setInterimTranscript('');
          if (completedText && onResultCallbackRef.current) {
            onResultCallbackRef.current(completedText);
          }
          finalTranscriptRef.current = '';
          latestTranscriptRef.current = '';
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch {
        setError('మైక్రోఫోన్ ప్రారంభించలేకపోయాము.');
        setIsListening(false);
        return false;
      }
    },
    [SpeechRecognitionAPI]
  );

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    clearError: () => setError(null),
    startListening,
    stopListening,
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Hook wrapping Web Speech API (`te-IN`) with continuous live transcription.
 * Never auto-submits on speech end — callers inspect/verify `transcript`
 * and trigger submission manually.
 */
export function useSpeechRecognition() {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const baseTextRef = useRef('');
  const finalizedRef = useRef('');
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

  const resetTranscript = useCallback(() => {
    baseTextRef.current = '';
    finalizedRef.current = '';
    latestTranscriptRef.current = '';
    setTranscript('');
  }, []);

  const startListening = useCallback(
    (seedText = '') => {
      if (!SpeechRecognitionAPI) {
        setError('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి టైప్ చేయండి.');
        return false;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore prior abort error
        }
      }

      setError(null);
      baseTextRef.current = (seedText || '').trim();
      finalizedRef.current = '';
      latestTranscriptRef.current = baseTextRef.current;
      setTranscript(baseTextRef.current);

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'te-IN';
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let finalJoined = '';
          let interimJoined = '';

          for (let i = 0; i < event.results.length; i += 1) {
            const segment = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalJoined += `${segment} `;
            } else {
              interimJoined += segment;
            }
          }

          finalizedRef.current = finalJoined.trim();
          const combined = [
            baseTextRef.current,
            finalizedRef.current,
            interimJoined.trim(),
          ]
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();

          latestTranscriptRef.current = combined;
          setTranscript(combined);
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
          const settled = [baseTextRef.current, finalizedRef.current]
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();

          const bestText = latestTranscriptRef.current || settled;
          if (bestText) {
            setTranscript(bestText);
          }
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
    transcript,
    setTranscript,
    error,
    clearError: () => setError(null),
    resetTranscript,
    startListening,
    stopListening,
  };
}

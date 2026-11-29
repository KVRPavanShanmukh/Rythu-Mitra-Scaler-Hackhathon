/**
 * Multilingual Continuous Speech Recognition Manager / React Hook.
 *
 * - Dynamically sets `recognition.lang` from `languageId` (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`).
 * - Preserves `continuous = true`, `interimResults = true`, manual editing, and explicit confirmation.
 * - Safely stops any active recognition session when `languageId` changes and waits for explicit user start.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CLICK_DEBOUNCE_MS,
  getSpeechMessages,
  getSpeechRecognitionConfig,
  LOW_CONFIDENCE_THRESHOLD,
  mapSpeechError,
} from './speechRecognitionConfig.js';

export { CLICK_DEBOUNCE_MS, LOW_CONFIDENCE_THRESHOLD, mapSpeechError };

export function useMultilingualSpeechRecognition({ languageId = 'en' } = {}) {
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionAPI);
  const speechConfig = getSpeechRecognitionConfig(languageId);
  const messages = getSpeechMessages(languageId);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [confidenceWarning, setConfidenceWarning] = useState(null);

  const languageIdRef = useRef(speechConfig.languageId);
  const prevLanguageIdRef = useRef(speechConfig.languageId);
  languageIdRef.current = speechConfig.languageId;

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

  const safeHaltRecognition = useCallback(
    ({ clearErrorState = false } = {}) => {
      shouldKeepListeningRef.current = false;
      clearRestartTimer();
      activeRunIdRef.current += 1;

      const active = recognitionRef.current;
      if (active) {
        detachAndClearRecognition(active);
        try {
          active.abort();
        } catch {
          // Ignore abort errors on already-stopped instance
        }
      }

      if (isMountedRef.current) {
        setIsListening(false);
        setInterimTranscript('');
        if (clearErrorState) {
          setError(null);
          setConfidenceWarning(null);
        }
      }
    },
    [clearRestartTimer, detachAndClearRecognition]
  );

  // Stop active recording safely on language switch; never auto-restart until user taps mic again
  useEffect(() => {
    if (prevLanguageIdRef.current !== speechConfig.languageId) {
      prevLanguageIdRef.current = speechConfig.languageId;
      safeHaltRecognition({ clearErrorState: true });
    }
  }, [speechConfig.languageId, safeHaltRecognition]);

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
    safeHaltRecognition();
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
  }, [safeHaltRecognition]);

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

      const activeLangId = languageIdRef.current;
      const activeCfg = getSpeechRecognitionConfig(activeLangId);
      const activeErrors = getSpeechMessages(activeLangId).errors;

      sessionFinalRef.current = '';

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = activeCfg.recognitionLang;
        recognition.continuous = activeCfg.continuous;
        recognition.interimResults = activeCfg.interimResults;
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
              setConfidenceWarning(activeErrors.LOW_CONFIDENCE);
            }
          }
        };

        recognition.onnomatch = () => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;
          if (!shouldKeepListeningRef.current) {
            hasErrorRef.current = true;
            setError(activeErrors.UNCLEAR_SPEECH);
          }
        };

        recognition.onerror = (event) => {
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          // Keep continuous listening alive across silent pauses unless user stops
          if (event.error === 'no-speech' && shouldKeepListeningRef.current) {
            detachAndClearRecognition(recognition);
            return;
          }

          if (event.error !== 'aborted') {
            shouldKeepListeningRef.current = false;
            clearRestartTimer();
            hasErrorRef.current = true;
            setError(mapSpeechError(event.error, languageIdRef.current));
          }
          setIsListening(false);
          setInterimTranscript('');
          detachAndClearRecognition(recognition);
        };

        recognition.onend = () => {
          detachAndClearRecognition(recognition);
          if (!isMountedRef.current || activeRunIdRef.current !== runId) return;

          if (sessionFinalRef.current) {
            baseTextRef.current = [baseTextRef.current, sessionFinalRef.current]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            sessionFinalRef.current = '';
          }

          setInterimTranscript('');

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
            setError(activeErrors.UNCLEAR_SPEECH);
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
          setError(activeErrors.MIC_BUSY);
        } else {
          setError(activeErrors.RECOGNITION_ERROR);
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

      const activeErrors = getSpeechMessages(languageIdRef.current).errors;

      if (!SpeechRecognitionAPI) {
        setError(activeErrors.UNSUPPORTED);
        return false;
      }

      if (recognitionRef.current || shouldKeepListeningRef.current) {
        setError(activeErrors.MIC_BUSY);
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
      safeHaltRecognition();
    };
  }, [safeHaltRecognition]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    transcript,
    setTranscript,
    error,
    confidenceWarning,
    recognitionLang: speechConfig.recognitionLang,
    expectingLabel: messages.expectingLangLabel(
      speechConfig.nativeName,
      speechConfig.recognitionLang
    ),
    clearError,
    resetTranscript,
    startListening,
    stopListening,
    retryListening,
  };
}

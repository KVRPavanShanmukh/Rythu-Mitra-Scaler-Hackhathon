import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareTeluguSpeechText } from '../utils/teluguSpeech.js';

export const TTS_MESSAGES = {
  UNSUPPORTED:
    'ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి పై సలహాను చదవండి.',
  NO_TELUGU_VOICE:
    'మీ బ్రౌజర్‌లో తెలుగు వాయిస్ అందుబాటులో లేదు. దయచేసి సలహాను చదవండి (తెలుగు వాయిస్ కోసం Microsoft Edge లేదా Android Chrome వాడండి).',
  AUTOPLAY_BLOCKED:
    'ఆటోమేటిక్ వాయిస్‌ను బ్రౌజర్ నిలిపింది. వినడానికి “వినండి” బటన్ నొక్కండి.',
  PLAYBACK_FAILED:
    'తెలుగు వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి పై సలహాను చదవండి.',
};

export function splitIntoSpeechChunks(text, maxChunkLength = 140) {
  const prepared = prepareTeluguSpeechText(text);
  const lines = prepared
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const chunks = [];

  for (const line of lines) {
    const sentences = line
      .split(/(?<!\d)[।.?!](?!\d)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      if (sentence.length <= maxChunkLength) {
        chunks.push(sentence);
        continue;
      }

      const parts = sentence.split(/,\s*/);
      let buffer = '';

      for (const part of parts) {
        const candidate = buffer ? `${buffer}, ${part}` : part;
        if (candidate.length <= maxChunkLength) {
          buffer = candidate;
        } else {
          if (buffer) chunks.push(buffer);
          if (part.length <= maxChunkLength) {
            buffer = part;
          } else {
            const words = part.split(/\s+/);
            let wordBuffer = '';
            for (const word of words) {
              const nextWordBuffer = wordBuffer ? `${wordBuffer} ${word}` : word;
              if (nextWordBuffer.length <= maxChunkLength) {
                wordBuffer = nextWordBuffer;
              } else {
                if (wordBuffer) chunks.push(wordBuffer);
                wordBuffer = word;
              }
            }
            buffer = wordBuffer;
          }
        }
      }

      if (buffer) chunks.push(buffer);
    }
  }

  return chunks;
}

export function selectBestTeluguVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const teluguVoices = voices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith('te')
  );
  if (teluguVoices.length === 0) return null;

  const exactTeIn = teluguVoices.filter(
    (v) => (v.lang || '').toLowerCase() === 'te-in'
  );
  const pool = exactTeIn.length > 0 ? exactTeIn : teluguVoices;

  const preferred = pool.find((v) =>
    /(natural|google|online|shruti|mohan)/i.test(v.name || '')
  );
  return preferred || pool[0];
}

/**
 * Pure browser Web Speech Synthesis (`te-IN`) hook.
 * - Cancels any previous speech before starting new speech (prevents overlap).
 * - Chunks long Telugu responses to prevent Chrome ~15s cutoff.
 * - Only marks `speakingMessageId` once `onstart` fires (never fakes playback).
 * - Gracefully reports when Telugu voices are unavailable in the browser.
 */
export function useTextToSpeech() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [ttsNotice, setTtsNotice] = useState(null);
  const [voices, setVoices] = useState([]);

  const isMountedRef = useRef(true);
  const sessionCounterRef = useRef(0);
  const startTimerRef = useRef(null);
  const activeUtteranceRef = useRef(null);

  const detachUtterance = useCallback((utterance) => {
    if (!utterance) return;
    utterance.onstart = null;
    utterance.onend = null;
    utterance.onerror = null;
    if (activeUtteranceRef.current === utterance) {
      activeUtteranceRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices() || [];
      if (isMountedRef.current && available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    sessionCounterRef.current += 1;
    if (startTimerRef.current) {
      clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    detachUtterance(activeUtteranceRef.current);
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    if (isMountedRef.current) {
      setSpeakingMessageId(null);
    }
  }, [detachUtterance, isSupported]);

  const speak = useCallback(
    (messageId, text, { autoTriggered = false, forceReplay = false } = {}) => {
      if (!text) return;

      // Toggle off if the user tapped the active speaking button (unless explicit replay)
      if (!autoTriggered && !forceReplay && speakingMessageId === messageId) {
        stop();
        return;
      }

      // Cancel any previous speech and invalidate stale callbacks before starting new speech
      stop();

      if (isMountedRef.current) {
        setTtsNotice(null);
      }

      if (!isSupported) {
        if (isMountedRef.current) {
          setTtsNotice(TTS_MESSAGES.UNSUPPORTED);
        }
        return;
      }

      const availableVoices = window.speechSynthesis.getVoices() || [];
      const resolvedVoices = availableVoices.length > 0 ? availableVoices : voices;
      const chosenVoice = selectBestTeluguVoice(resolvedVoices);

      // If browser finished enumerating voices and no Telugu voice exists, report honestly
      if (resolvedVoices.length > 0 && !chosenVoice) {
        if (isMountedRef.current) {
          setSpeakingMessageId(null);
          setTtsNotice(TTS_MESSAGES.NO_TELUGU_VOICE);
        }
        return;
      }

      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;

      const currentSession = sessionCounterRef.current;

      const speakChunkAtIndex = (index) => {
        if (!isMountedRef.current || sessionCounterRef.current !== currentSession) {
          return;
        }

        if (index >= chunks.length) {
          detachUtterance(activeUtteranceRef.current);
          setSpeakingMessageId(null);
          return;
        }

        const utterance = new window.SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = chosenVoice?.lang || 'te-IN';
        utterance.rate = 0.94;
        utterance.pitch = 1.0;

        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.onstart = () => {
          if (!isMountedRef.current || sessionCounterRef.current !== currentSession) {
            return;
          }
          setSpeakingMessageId(messageId);
        };

        utterance.onend = () => {
          detachUtterance(utterance);
          if (!isMountedRef.current || sessionCounterRef.current !== currentSession) {
            return;
          }
          speakChunkAtIndex(index + 1);
        };

        utterance.onerror = (event) => {
          detachUtterance(utterance);
          if (!isMountedRef.current || sessionCounterRef.current !== currentSession) {
            return;
          }
          setSpeakingMessageId(null);

          if (event?.error === 'interrupted' || event?.error === 'canceled') {
            return;
          }
          if (event?.error === 'not-allowed') {
            setTtsNotice(TTS_MESSAGES.AUTOPLAY_BLOCKED);
          } else if (
            event?.error === 'language-unavailable' ||
            event?.error === 'voice-unavailable'
          ) {
            setTtsNotice(TTS_MESSAGES.NO_TELUGU_VOICE);
          } else {
            setTtsNotice(TTS_MESSAGES.PLAYBACK_FAILED);
          }
        };

        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      // Small delay after cancel() prevents Chrome/Windows from dropping the first chunk
      startTimerRef.current = setTimeout(() => {
        startTimerRef.current = null;
        speakChunkAtIndex(0);
      }, 60);
    },
    [detachUtterance, isSupported, speakingMessageId, stop, voices]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      sessionCounterRef.current += 1;
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      detachUtterance(activeUtteranceRef.current);
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [detachUtterance, isSupported]);

  return {
    isSupported,
    speakingMessageId,
    loadingMessageId: null,
    ttsNotice,
    speak,
    stop,
  };
}

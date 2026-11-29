import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareTeluguSpeechText } from '../utils/teluguSpeech';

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
          buffer = part;
        }
      }

      if (buffer) chunks.push(buffer);
    }
  }

  return chunks;
}

function selectBestTeluguVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const teluguVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('te')
  );
  if (teluguVoices.length === 0) return null;
  const preferred = teluguVoices.find((v) =>
    /(natural|google|online|shruti|mohan)/i.test(v.name)
  );
  return preferred || teluguVoices[0];
}

/**
 * Plays natural Telugu neural audio via `/api/tts` (te-IN-ShrutiNeural MP3),
 * with seamless client-side Blob caching and Web Speech Synthesis fallback.
 */
export function useTextToSpeech() {
  const hasSpeechSynthesis =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [loadingMessageId, setLoadingMessageId] = useState(null);
  const [ttsNotice, setTtsNotice] = useState(null);

  const audioRef = useRef(null);
  const activeObjectUrlRef = useRef(null);
  const blobCacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);
  const sessionCounterRef = useRef(0);
  const activeUtteranceRef = useRef(null);

  const cleanupCurrentAudio = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (hasSpeechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [hasSpeechSynthesis]);

  const stop = useCallback(() => {
    sessionCounterRef.current += 1;
    cleanupCurrentAudio();
    setLoadingMessageId(null);
    setSpeakingMessageId(null);
  }, [cleanupCurrentAudio]);

  const speakWithBrowserFallback = useCallback(
    (messageId, text, currentSession) => {
      if (!hasSpeechSynthesis) {
        setTtsNotice('వాయిస్ ప్లేబ్యాక్ ప్రస్తుతం అందుబాటులో లేదు.');
        setSpeakingMessageId(null);
        return;
      }

      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) {
        setSpeakingMessageId(null);
        return;
      }

      const voices = window.speechSynthesis.getVoices();
      const chosenVoice = selectBestTeluguVoice(voices);

      if (voices.length > 0 && !chosenVoice) {
        setTtsNotice(
          'ఇంటర్నెట్ కనెక్షన్ లేకపోవడం వల్ల స్థానిక వాయిస్ వాడుతున్నాము; ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ లేదు.'
        );
      }

      setSpeakingMessageId(messageId);

      const speakChunk = (index) => {
        if (sessionCounterRef.current !== currentSession) return;
        if (index >= chunks.length) {
          activeUtteranceRef.current = null;
          setSpeakingMessageId(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = chosenVoice?.lang || 'te-IN';
        utterance.rate = 0.94;
        if (chosenVoice) utterance.voice = chosenVoice;

        utterance.onend = () => {
          if (sessionCounterRef.current !== currentSession) return;
          speakChunk(index + 1);
        };
        utterance.onerror = () => {
          if (sessionCounterRef.current !== currentSession) return;
          activeUtteranceRef.current = null;
          setSpeakingMessageId(null);
        };

        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      setTimeout(() => speakChunk(0), 60);
    },
    [hasSpeechSynthesis]
  );

  const speak = useCallback(
    async (messageId, text, { autoTriggered = false } = {}) => {
      if (!text) return;

      if (!autoTriggered && (speakingMessageId === messageId || loadingMessageId === messageId)) {
        stop();
        return;
      }

      stop();
      setTtsNotice(null);

      const currentSession = sessionCounterRef.current;

      try {
        let blob = blobCacheRef.current.get(text);

        if (!blob) {
          setLoadingMessageId(messageId);
          const controller = new AbortController();
          abortControllerRef.current = controller;

          const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`TTS HTTP ${response.status}`);
          }

          blob = await response.blob();
          if (blobCacheRef.current.size >= 30) {
            const firstKey = blobCacheRef.current.keys().next().value;
            blobCacheRef.current.delete(firstKey);
          }
          blobCacheRef.current.set(text, blob);
        }

        if (sessionCounterRef.current !== currentSession) return;

        setLoadingMessageId(null);
        const objectUrl = URL.createObjectURL(blob);
        activeObjectUrlRef.current = objectUrl;

        const audio = new Audio(objectUrl);
        audioRef.current = audio;

        audio.onended = () => {
          if (sessionCounterRef.current !== currentSession) return;
          cleanupCurrentAudio();
          setSpeakingMessageId(null);
        };

        audio.onerror = () => {
          if (sessionCounterRef.current !== currentSession) return;
          cleanupCurrentAudio();
          speakWithBrowserFallback(messageId, text, currentSession);
        };

        setSpeakingMessageId(messageId);
        await audio.play();
      } catch (err) {
        if (err?.name === 'AbortError' || sessionCounterRef.current !== currentSession) {
          return;
        }
        setLoadingMessageId(null);

        if (err?.name === 'NotAllowedError') {
          // Browser blocked automatic playback; keep the Listen button ready for one tap
          cleanupCurrentAudio();
          setSpeakingMessageId(null);
          return;
        }

        speakWithBrowserFallback(messageId, text, currentSession);
      }
    },
    [
      cleanupCurrentAudio,
      loadingMessageId,
      speakWithBrowserFallback,
      speakingMessageId,
      stop,
    ]
  );

  useEffect(() => {
    return () => {
      sessionCounterRef.current += 1;
      cleanupCurrentAudio();
    };
  }, [cleanupCurrentAudio]);

  return {
    speakingMessageId,
    loadingMessageId,
    ttsNotice,
    speak,
    stop,
  };
}

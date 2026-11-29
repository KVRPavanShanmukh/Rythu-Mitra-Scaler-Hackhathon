import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Normalizes Telugu text so browser speech synthesis pronounces bullets,
 * abbreviations, and punctuation naturally without skipping or stalling.
 */
export function prepareTeluguSpeechText(rawText) {
  if (!rawText) return '';

  return rawText
    .replace(/మి\.లీ\.?/g, 'మిల్లీ లీటర్ల')
    .replace(/గ్రా\.?/g, 'గ్రాముల')
    .replace(/కి\.మీ\.?/g, 'కిలోమీటర్ల')
    .replace(/ఉదా\s*:/g, 'ఉదాహరణకు,')
    .replace(/\(?\s*RSK\s*\)?/gi, 'ఆర్ ఎస్ కే')
    .replace(/^\s*1\.\s*/gm, 'మొదటిది, ')
    .replace(/^\s*2\.\s*/gm, 'రెండవది, ')
    .replace(/^\s*3\.\s*/gm, 'మూడవది, ')
    .replace(/^\s*4\.\s*/gm, 'నాల్గవది, ')
    .replace(/^\s*5\.\s*/gm, 'ఐదవది, ')
    .replace(/[()]/g, ', ')
    .replace(/\//g, ' లేదా ')
    .replace(/:/g, ',')
    .replace(/—|–/g, ', ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,{2,}/g, ',')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Splits Telugu text into short sentence chunks (< 140 chars) so Chrome/Edge
 * Web Speech Synthesis never hits the ~15-second utterance cutoff bug.
 */
export function splitIntoSpeechChunks(text, maxChunkLength = 140) {
  const prepared = prepareTeluguSpeechText(text);
  const lines = prepared
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const chunks = [];

  for (const line of lines) {
    // Split at sentence enders while keeping decimal numbers (e.g. 2.5) intact
    const sentences = line
      .split(/(?<!\d)[।.?!](?!\d)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      if (sentence.length <= maxChunkLength) {
        chunks.push(sentence);
        continue;
      }

      // Split overly long sentences at commas or spaces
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

      if (buffer) {
        chunks.push(buffer);
      }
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

  // Prefer natural/Google/online Telugu voices for clearest pronunciation
  const preferred = teluguVoices.find((v) =>
    /(natural|google|online|shruti|mohan)/i.test(v.name)
  );
  return preferred || teluguVoices[0];
}

/**
 * Hook wrapping Web Speech Synthesis with sequential chunk playback,
 * GC-safe utterance references, and async voice loading for full Telugu readout.
 */
export function useTextToSpeech() {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [ttsNotice, setTtsNotice] = useState(null);
  const [voices, setVoices] = useState([]);

  const activeUtteranceRef = useRef(null);
  const startTimerRef = useRef(null);
  const sessionCounterRef = useRef(0);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available && available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    sessionCounterRef.current += 1;
    if (startTimerRef.current) {
      clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, [isSupported]);

  const speak = useCallback(
    (messageId, text) => {
      if (!text) return;

      if (speakingMessageId === messageId) {
        stop();
        return;
      }

      stop();
      setTtsNotice(null);

      if (!isSupported) {
        setTtsNotice('ఈ బ్రౌజర్‌లో వాయిస్ ప్లేబ్యాక్ అందుబాటులో లేదు.');
        return;
      }

      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;

      const currentSession = sessionCounterRef.current;
      const latestVoices = window.speechSynthesis.getVoices();
      const resolvedVoices = latestVoices.length > 0 ? latestVoices : voices;
      const chosenVoice = selectBestTeluguVoice(resolvedVoices);

      if (resolvedVoices.length > 0 && !chosenVoice) {
        setTtsNotice(
          'ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ లేదు. స్పష్టమైన తెలుగు మాట కోసం Microsoft Edge లేదా Android Chrome వాడండి.'
        );
      }

      setSpeakingMessageId(messageId);

      const speakChunkAtIndex = (index) => {
        if (sessionCounterRef.current !== currentSession) return;

        if (index >= chunks.length) {
          activeUtteranceRef.current = null;
          setSpeakingMessageId(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = chosenVoice?.lang || 'te-IN';
        utterance.rate = 0.94;
        utterance.pitch = 1.0;

        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.onend = () => {
          if (sessionCounterRef.current !== currentSession) return;
          speakChunkAtIndex(index + 1);
        };

        utterance.onerror = (event) => {
          if (sessionCounterRef.current !== currentSession) return;
          if (event.error !== 'interrupted' && event.error !== 'canceled') {
            setTtsNotice(
              'తెలుగు వాయిస్ స్పష్టంగా వినిపించడానికి Chrome లేదా Edge బ్రౌజర్ వాడండి.'
            );
          }
          activeUtteranceRef.current = null;
          setSpeakingMessageId(null);
        };

        // Keep strong ref so Chrome does not garbage-collect the utterance mid-speech
        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      // Small delay after cancel() prevents Chrome/Windows from dropping the first chunk
      startTimerRef.current = setTimeout(() => {
        startTimerRef.current = null;
        speakChunkAtIndex(0);
      }, 60);
    },
    [isSupported, speakingMessageId, stop, voices]
  );

  useEffect(() => {
    return () => {
      sessionCounterRef.current += 1;
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current);
      }
      activeUtteranceRef.current = null;
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    speakingMessageId,
    ttsNotice,
    speak,
    stop,
  };
}

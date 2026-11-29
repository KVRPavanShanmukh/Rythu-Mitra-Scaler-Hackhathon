/**
 * Language-Locked Neural TTS Provider calling `/api/tts`.
 *
 * Uses one deterministic primary voice per language (`lockVoiceConfiguration`),
 * verifies returned voice metadata headers to detect unexpected mismatches,
 * and supports whole-response MP3 caching & cancellation.
 */

import { lockVoiceConfiguration } from './voiceRegistry.js';

const MAX_BLOB_CACHE = 80;

export function createNeuralTtsProvider() {
  const resultCache = new Map();
  const inflightMap = new Map();
  const activeAbortControllers = new Set();

  const makeCacheKey = (segment, lockedVoice) =>
    `${lockedVoice.languageId}|${lockedVoice.voiceName}|${segment.text}|${segment.neuralRate}|${segment.neuralPitch}`;

  const fetchAudioPayload = async (segment, languageOrLock = 'en') => {
    const lockedVoice =
      languageOrLock && typeof languageOrLock === 'object'
        ? languageOrLock
        : lockVoiceConfiguration(languageOrLock);

    const key = makeCacheKey(segment, lockedVoice);

    if (resultCache.has(key)) {
      return resultCache.get(key);
    }
    if (inflightMap.has(key)) {
      return inflightMap.get(key);
    }

    const controller = new AbortController();
    activeAbortControllers.add(controller);

    const requestPromise = (async () => {
      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: segment.text,
            languageId: lockedVoice.languageId,
            locale: lockedVoice.locale,
            voice: lockedVoice.voiceName,
            rate: segment.neuralRate,
            pitch: segment.neuralPitch,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Neural TTS HTTP ${response.status}`);
        }

        const returnedVoice = response.headers?.get?.('X-Rythu-Tts-Voice') || '';
        const returnedLang = response.headers?.get?.('X-Rythu-Tts-Lang') || '';
        const returnedLocale = response.headers?.get?.('X-Rythu-Tts-Locale') || '';
        const returnedGender = response.headers?.get?.('X-Rythu-Tts-Gender') || '';
        const returnedProvider =
          response.headers?.get?.('X-Rythu-Tts-Provider') || 'msedge-tts';

        if (returnedVoice && returnedVoice !== lockedVoice.voiceName) {
          throw new Error(
            `Voice identity mismatch: expected ${lockedVoice.voiceName}, got ${returnedVoice}`
          );
        }

        const blob = await response.blob();
        if (!blob || blob.size === 0) {
          throw new Error('Empty neural TTS audio response');
        }

        const payload = {
          blob,
          meta: {
            voiceId: returnedVoice || lockedVoice.voiceName,
            languageId: returnedLang || lockedVoice.languageId,
            locale: returnedLocale || lockedVoice.locale,
            gender: returnedGender || lockedVoice.gender,
            provider: returnedProvider,
          },
        };

        if (resultCache.size >= MAX_BLOB_CACHE) {
          const oldest = resultCache.keys().next().value;
          resultCache.delete(oldest);
        }
        resultCache.set(key, payload);
        return payload;
      } finally {
        activeAbortControllers.delete(controller);
        inflightMap.delete(key);
      }
    })();

    inflightMap.set(key, requestPromise);
    return requestPromise;
  };

  const fetchAudioBlob = async (segment, languageOrLock = 'en') => {
    const payload = await fetchAudioPayload(segment, languageOrLock);
    return payload.blob;
  };

  const prefetch = (segment, languageOrLock = 'en') => {
    if (!segment?.text) return;
    fetchAudioPayload(segment, languageOrLock).catch(() => {
      // Prefetch errors are handled during active playback setup
    });
  };

  const abortAll = () => {
    for (const controller of activeAbortControllers) {
      controller.abort();
    }
    activeAbortControllers.clear();
  };

  return {
    id: 'neural',
    fetchAudioPayload,
    fetchAudioBlob,
    prefetch,
    abortAll,
  };
}

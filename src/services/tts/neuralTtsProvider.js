/**
 * Language-Aware Neural TTS Provider calling `/api/tts`.
 * Resolves verified primary voice per language via `voiceRegistry.js`
 * (`en-IN-NeerjaExpressiveNeural` Female, `te-IN-ShrutiNeural` Female,
 * `ta-IN-PallaviNeural` Female, `kn-IN-GaganNeural` Male, `ml-IN-MidhunNeural` Male),
 * with client Blob caching and prefetching.
 */

import { getVoiceProfile, resolveNeuralVoice } from './voiceRegistry.js';

const MAX_BLOB_CACHE = 80;

export function createNeuralTtsProvider() {
  const blobCache = new Map();
  const inflightMap = new Map();
  const activeAbortControllers = new Set();

  const makeCacheKey = (segment, languageId, voiceName) =>
    `${languageId}|${voiceName}|${segment.text}|${segment.neuralRate}|${segment.neuralPitch}`;

  const fetchAudioBlob = async (segment, languageId = 'en') => {
    const profile = getVoiceProfile(languageId);
    const voiceName = resolveNeuralVoice(profile.languageId);
    const key = makeCacheKey(segment, profile.languageId, voiceName);

    if (blobCache.has(key)) {
      return blobCache.get(key);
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
            languageId: profile.languageId,
            voice: voiceName,
            rate: segment.neuralRate,
            pitch: segment.neuralPitch,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Neural TTS HTTP ${response.status}`);
        }

        const blob = await response.blob();
        if (!blob || blob.size === 0) {
          throw new Error('Empty neural TTS audio response');
        }

        if (blobCache.size >= MAX_BLOB_CACHE) {
          const oldest = blobCache.keys().next().value;
          blobCache.delete(oldest);
        }
        blobCache.set(key, blob);
        return blob;
      } finally {
        activeAbortControllers.delete(controller);
        inflightMap.delete(key);
      }
    })();

    inflightMap.set(key, requestPromise);
    return requestPromise;
  };

  const prefetch = (segment, languageId = 'en') => {
    if (!segment?.text) return;
    fetchAudioBlob(segment, languageId).catch(() => {
      // Prefetch failures are handled transparently during active playback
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
    fetchAudioBlob,
    prefetch,
    abortAll,
  };
}

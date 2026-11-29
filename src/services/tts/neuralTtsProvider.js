/**
 * Neural Telugu TTS Provider calling `/api/tts` (`te-IN-ShrutiNeural` with SSML prosody).
 * Supports per-segment prosody (`rate`, `pitch`), Blob caching, prefetching, and aborting.
 */

const MAX_BLOB_CACHE = 60;

export function createNeuralTtsProvider() {
  const blobCache = new Map();
  const inflightMap = new Map();
  let activeAbortControllers = new Set();

  const makeCacheKey = (segment) =>
    `${segment.text}|${segment.neuralRate}|${segment.neuralPitch}`;

  const fetchAudioBlob = async (segment) => {
    const key = makeCacheKey(segment);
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

  const prefetch = (segment) => {
    if (!segment?.text) return;
    fetchAudioBlob(segment).catch(() => {
      // Prefetch errors are handled when the segment is actually played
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

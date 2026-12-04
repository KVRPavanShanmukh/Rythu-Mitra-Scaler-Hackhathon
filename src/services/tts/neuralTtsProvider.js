/**
 * Language-Locked Neural TTS Client Provider calling `/api/tts`.
 *
 * - Supports server-configured provider routing (`existing`, `sarvam`, `google`, `auto`)
 *   and optional explicit provider comparison (`provider: 'existing' | 'sarvam' | 'google'`).
 * - Validates returned voice, language, and provider metadata headers to reject
 *   cross-language mismatches or silent identity drift.
 * - Reports real request latency & fallback status cleanly to callers.
 */

import { maskPiiForExternalSpeech } from './speechFormatter.js';
import { lockVoiceConfiguration, normalizeProviderKey } from './voiceRegistry.js';

const MAX_BLOB_CACHE = 80;

export function createNeuralTtsProvider() {
  const resultCache = new Map();
  const inflightMap = new Map();
  const activeAbortControllers = new Set();

  const makeCacheKey = (segment, lockedVoice, providerOverride) =>
    [
      providerOverride || lockedVoice.providerKey || 'server',
      lockedVoice.providerName || '',
      lockedVoice.model || '',
      lockedVoice.languageId,
      lockedVoice.voiceName,
      `style=${segment.style || ''},rate=${segment.neuralRate},pitch=${segment.neuralPitch},pace=${segment.sarvamPace || ''}`,
      maskPiiForExternalSpeech(segment.text),
    ].join('|');

  const fetchAudioPayload = async (
    segment,
    languageOrLock = 'en',
    { provider = null } = {}
  ) => {
    const providerKey = provider ? normalizeProviderKey(provider) : null;
    const lockedVoice =
      languageOrLock && typeof languageOrLock === 'object'
        ? languageOrLock
        : lockVoiceConfiguration(languageOrLock, providerKey || 'existing');

    const key = makeCacheKey(segment, lockedVoice, providerKey);

    if (resultCache.has(key)) {
      return resultCache.get(key);
    }
    if (inflightMap.has(key)) {
      return inflightMap.get(key);
    }

    const controller = new AbortController();
    activeAbortControllers.add(controller);

    const startedAt = Date.now();

    const requestPromise = (async () => {
      try {
        const sanitizedText = maskPiiForExternalSpeech(segment.text);
        const payloadBody = {
          text: sanitizedText,
          languageId: lockedVoice.languageId,
          locale: lockedVoice.locale,
          voice: lockedVoice.voiceName,
          rate: segment.neuralRate,
          pitch: segment.neuralPitch,
          ...(providerKey ? { provider: providerKey } : {}),
        };

        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadBody),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMsg = `Neural TTS HTTP ${response.status}`;
          try {
            const errJson = await response.json();
            if (errJson?.details || errJson?.error) {
              errMsg = `${errMsg}: ${errJson.details || errJson.error}`;
            }
          } catch {
            // Preserve HTTP status error if body isn't JSON
          }
          throw new Error(errMsg);
        }

        const returnedVoice = response.headers?.get?.('X-Rythu-Tts-Voice') || '';
        const returnedLang = response.headers?.get?.('X-Rythu-Tts-Lang') || '';
        const returnedLocale = response.headers?.get?.('X-Rythu-Tts-Locale') || '';
        const returnedGender = response.headers?.get?.('X-Rythu-Tts-Gender') || '';
        const returnedProvider =
          response.headers?.get?.('X-Rythu-Tts-Provider') ||
          lockedVoice.providerName ||
          'msedge-tts';
        const returnedProviderKey =
          response.headers?.get?.('X-Rythu-Tts-Provider-Key') || '';
        const returnedModel =
          response.headers?.get?.('X-Rythu-Tts-Model') || lockedVoice.model || 'neural-edge';
        const serverLatencyMs = Number(
          response.headers?.get?.('X-Rythu-Tts-Latency-Ms')
        );
        const fallbackActivated =
          response.headers?.get?.('X-Rythu-Tts-Fallback') === 'true';

        if (returnedLang && returnedLang !== lockedVoice.languageId) {
          throw new Error(
            `Language mismatch: expected ${lockedVoice.languageId}, got ${returnedLang}`
          );
        }

        // Verify voice lock against expected provider voice whenever using default `existing`
        // provider or when an explicit provider override was requested.
        const isExistingOrExplicit =
          !returnedProviderKey ||
          returnedProviderKey === 'existing' ||
          Boolean(providerKey);

        if (providerKey && returnedProviderKey && returnedProviderKey !== providerKey) {
          throw new Error(
            `Provider mismatch: expected ${providerKey}, got ${returnedProviderKey}`
          );
        }

        if (
          isExistingOrExplicit &&
          returnedVoice &&
          returnedVoice !== lockedVoice.voiceName
        ) {
          throw new Error(
            `Voice identity mismatch: expected ${lockedVoice.voiceName}, got ${returnedVoice}`
          );
        }

        const blob = await response.blob();
        if (!blob || blob.size === 0) {
          throw new Error('Empty neural TTS audio response');
        }

        const roundTripMs = Date.now() - startedAt;

        const payload = {
          blob,
          meta: {
            voiceId: returnedVoice || lockedVoice.voiceName,
            languageId: returnedLang || lockedVoice.languageId,
            locale: returnedLocale || lockedVoice.locale,
            gender: returnedGender || lockedVoice.gender,
            provider: returnedProvider,
            providerKey: returnedProviderKey || providerKey || lockedVoice.providerKey,
            model: returnedModel,
            latencyMs: Number.isFinite(serverLatencyMs) ? serverLatencyMs : roundTripMs,
            roundTripMs,
            fallbackActivated,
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

  const fetchProvidersSummary = async () => {
    const response = await fetch('/api/tts/providers', { method: 'GET' });
    if (!response.ok) {
      throw new Error(`Provider status check HTTP ${response.status}`);
    }
    return response.json();
  };

  const fetchAudioBlob = async (segment, languageOrLock = 'en', opts = {}) => {
    const payload = await fetchAudioPayload(segment, languageOrLock, opts);
    return payload.blob;
  };

  const prefetch = (segment, languageOrLock = 'en', opts = {}) => {
    if (!segment?.text) return;
    fetchAudioPayload(segment, languageOrLock, opts).catch(() => {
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
    fetchProvidersSummary,
    prefetch,
    abortAll,
  };
}

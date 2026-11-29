import { normalizeLanguageId } from '../i18n/languageConfig.js';
import { buildSpeechSegments } from './speechFormatter.js';
import { classifySpeechStyle, SPEECH_STYLES } from './speechStyle.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import {
  createBrowserTtsProvider,
  getBrowserTtsMessages,
} from './browserTtsProvider.js';
import { lockVoiceConfiguration } from './voiceRegistry.js';

const IS_DEV =
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV)) ||
  (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production');

function logTtsDiagnostics(details) {
  if (!IS_DEV || typeof console === 'undefined') return;
  console.info('[RythuMitra TTS]', {
    language: details.languageId,
    locale: details.locale,
    voiceId: details.voiceId,
    gender: details.gender,
    provider: details.provider,
    segmentCount: details.segmentCount,
    fallbackActivated: details.fallbackActivated,
    fallbackReason: details.fallbackReason || null,
  });
}

/**
 * Provider-Independent Multilingual TTS Coordinator with Strict Voice-Lock Guarantee.
 *
 * Consistency guarantees:
 * 1. Locks `{ languageId, locale, voiceName, gender }` once at the start of `speak()`
 *    for the entire response. Mid-playback language switches apply only to the NEXT response.
 * 2. Synthesizes short conversational responses as ONE cohesive `/api/tts` request so all
 *    sentences share one uninterrupted forward neural pass.
 * 3. When multiple chunks are needed, fetches and validates ALL segments upfront with the
 *    exact locked voice before playback begins — eliminating mid-response provider switching
 *    or mixing neural audio with browser SpeechSynthesis within the same response.
 * 4. If neural synthesis fails before playback starts, makes ONE whole-response fallback
 *    decision to `browserProvider` (strictly same-language & gender-compatible).
 */
export function createTtsCoordinator({
  onStateChange,
  neuralProvider = createNeuralTtsProvider(),
  browserProvider = createBrowserTtsProvider(),
  createAudio = (url) => new Audio(url),
} = {}) {
  let sessionCounter = 0;
  let activeAudio = null;
  let activeObjectUrl = null;
  let pauseTimer = null;

  const cleanupPlayback = () => {
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    neuralProvider.abortAll();

    if (activeAudio) {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
      activeAudio = null;
    }
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
    browserProvider.stop();
  };

  const emitState = (partial) => {
    onStateChange?.(partial);
  };

  const stop = () => {
    sessionCounter += 1;
    cleanupPlayback();
    emitState({
      speakingMessageId: null,
      loadingMessageId: null,
    });
  };

  const speakWholeResponseWithBrowser = (
    segments,
    messageId,
    style,
    lockedVoice,
    sessionId,
    fallbackReason,
    noticeMessage
  ) => {
    if (sessionId !== sessionCounter) return;

    logTtsDiagnostics({
      languageId: lockedVoice.languageId,
      locale: lockedVoice.locale,
      voiceId: `browser(${lockedVoice.gender})`,
      gender: lockedVoice.gender,
      provider: 'browser',
      segmentCount: segments.length,
      fallbackActivated: true,
      fallbackReason,
    });

    emitState({
      loadingMessageId: null,
      activeProvider: 'browser',
      activeStyle: style,
      activeVoice: `browser:${lockedVoice.locale}`,
      ...(noticeMessage ? { ttsNotice: noticeMessage } : {}),
    });

    const playBrowserStep = (idx) => {
      if (sessionId !== sessionCounter) return;
      if (idx >= segments.length) {
        emitState({ speakingMessageId: null });
        return;
      }

      const segment = segments[idx];
      browserProvider.speakSegment(segment, {
        languageId: lockedVoice.languageId,
        onStart: () => {
          if (sessionId !== sessionCounter) return;
          emitState({ speakingMessageId: messageId });
        },
        onEnd: () => {
          if (sessionId !== sessionCounter) return;
          if (segment.pauseAfterMs > 0 && idx + 1 < segments.length) {
            pauseTimer = setTimeout(() => {
              pauseTimer = null;
              playBrowserStep(idx + 1);
            }, segment.pauseAfterMs);
          } else {
            playBrowserStep(idx + 1);
          }
        },
        onError: (errMsg) => {
          if (sessionId !== sessionCounter) return;
          emitState({
            speakingMessageId: null,
            ttsNotice: errMsg,
          });
        },
      });
    };

    pauseTimer = setTimeout(() => {
      pauseTimer = null;
      playBrowserStep(0);
    }, 55);
  };

  const speak = async (
    messageId,
    text,
    {
      languageId = 'en',
      style = null,
      intent = 'GENERAL_AGRICULTURE',
      isConversationComplete = false,
      isFinalGuidance = false,
    } = {}
  ) => {
    if (!text) return;

    stop();
    const sessionId = sessionCounter;
    const lang = normalizeLanguageId(languageId);
    const lockedVoice = lockVoiceConfiguration(lang);
    const msgs = getBrowserTtsMessages(lang);

    const resolvedStyle =
      style ||
      classifySpeechStyle({
        intent,
        voiceText: text,
        isConversationComplete,
        isFinalGuidance,
      }) ||
      SPEECH_STYLES.FRIENDLY;

    const segments = buildSpeechSegments(text, resolvedStyle, lang);
    if (segments.length === 0) return;

    emitState({
      ttsNotice: null,
      activeStyle: resolvedStyle,
      loadingMessageId: messageId,
      activeProvider: 'neural',
      activeVoice: lockedVoice.voiceName,
    });

    // Synthesize ALL segments upfront for this locked response so we NEVER
    // mix neural audio for sentence 1 with browser fallback for sentence 2.
    let payloads;
    try {
      payloads = await Promise.all(
        segments.map((seg) =>
          neuralProvider.fetchAudioPayload
            ? neuralProvider.fetchAudioPayload(seg, lockedVoice)
            : neuralProvider
                .fetchAudioBlob(seg, lockedVoice.languageId)
                .then((blob) => ({
                  blob,
                  meta: {
                    voiceId: lockedVoice.voiceName,
                    languageId: lockedVoice.languageId,
                    locale: lockedVoice.locale,
                    gender: lockedVoice.gender,
                    provider: lockedVoice.providerName,
                  },
                }))
        )
      );
    } catch (err) {
      if (sessionId !== sessionCounter) return;
      if (err?.name === 'AbortError') return;

      cleanupPlayback();
      speakWholeResponseWithBrowser(
        segments,
        messageId,
        resolvedStyle,
        lockedVoice,
        sessionId,
        err?.message || 'Neural TTS fetch failed',
        msgs.FALLBACK_NOTICE
      );
      return;
    }

    if (sessionId !== sessionCounter) return;

    logTtsDiagnostics({
      languageId: lockedVoice.languageId,
      locale: lockedVoice.locale,
      voiceId: lockedVoice.voiceName,
      gender: lockedVoice.gender,
      provider: 'neural',
      segmentCount: segments.length,
      fallbackActivated: false,
      fallbackReason: null,
    });

    let hasStartedAudioPlayback = false;

    const playPreparedNeuralStep = async (idx) => {
      if (sessionId !== sessionCounter) return;
      if (idx >= payloads.length) {
        cleanupPlayback();
        emitState({
          speakingMessageId: null,
          loadingMessageId: null,
        });
        return;
      }

      const segment = segments[idx];
      const payload = payloads[idx];

      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }

      const objectUrl = URL.createObjectURL(payload.blob);
      activeObjectUrl = objectUrl;

      const audio = createAudio(objectUrl);
      activeAudio = audio;

      audio.onended = () => {
        if (sessionId !== sessionCounter) return;
        if (activeObjectUrl) {
          URL.revokeObjectURL(activeObjectUrl);
          activeObjectUrl = null;
        }
        activeAudio = null;

        if (segment.pauseAfterMs > 0 && idx + 1 < payloads.length) {
          pauseTimer = setTimeout(() => {
            pauseTimer = null;
            playPreparedNeuralStep(idx + 1);
          }, segment.pauseAfterMs);
        } else {
          playPreparedNeuralStep(idx + 1);
        }
      };

      audio.onerror = () => {
        if (sessionId !== sessionCounter) return;
        cleanupPlayback();
        // If playback hasn't started yet, do a clean whole-response browser fallback;
        // if neural audio already played partially, stop cleanly instead of mixing speakers.
        if (!hasStartedAudioPlayback) {
          speakWholeResponseWithBrowser(
            segments,
            messageId,
            resolvedStyle,
            lockedVoice,
            sessionId,
            'Audio element playback error',
            msgs.FALLBACK_NOTICE
          );
        } else {
          emitState({
            speakingMessageId: null,
            loadingMessageId: null,
            ttsNotice: msgs.PLAYBACK_FAILED,
          });
        }
      };

      emitState({
        loadingMessageId: null,
        speakingMessageId: messageId,
        activeStyle: resolvedStyle,
        activeProvider: 'neural',
        activeVoice: payload.meta?.voiceId || lockedVoice.voiceName,
      });

      try {
        await audio.play();
        hasStartedAudioPlayback = true;
      } catch (err) {
        if (sessionId !== sessionCounter) return;
        if (err?.name === 'AbortError') return;

        cleanupPlayback();
        if (err?.name === 'NotAllowedError') {
          emitState({
            speakingMessageId: null,
            loadingMessageId: null,
            ttsNotice: msgs.AUTOPLAY_BLOCKED,
          });
          return;
        }

        if (!hasStartedAudioPlayback) {
          speakWholeResponseWithBrowser(
            segments,
            messageId,
            resolvedStyle,
            lockedVoice,
            sessionId,
            err?.message || 'Audio play() rejected',
            msgs.FALLBACK_NOTICE
          );
        } else {
          emitState({
            speakingMessageId: null,
            loadingMessageId: null,
            ttsNotice: msgs.PLAYBACK_FAILED,
          });
        }
      }
    };

    playPreparedNeuralStep(0);
  };

  return {
    speak,
    stop,
    refreshBrowserVoices: browserProvider.refreshVoices,
  };
}

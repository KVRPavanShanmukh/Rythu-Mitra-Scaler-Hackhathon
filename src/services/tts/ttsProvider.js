import { normalizeLanguageId } from '../i18n/languageConfig.js';
import { buildSpeechSegments } from './speechFormatter.js';
import { classifySpeechStyle, SPEECH_STYLES } from './speechStyle.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import {
  createBrowserTtsProvider,
  getBrowserTtsMessages,
} from './browserTtsProvider.js';
import { resolveNeuralVoice } from './voiceRegistry.js';

/**
 * Provider-Independent Multilingual TTS Coordinator.
 * - Routes each language (`en`, `te`, `ta`, `kn`, `ml`) to its configured primary neural voice
 *   via `/api/tts` with sentence-level SSML prosody and background segment prefetching.
 * - Falls back strictly to a same-language, gender-compatible browser voice via `browserTtsProvider`
 *   if `/api/tts` fails.
 * - Strictly prevents overlapping audio across messages or language switches via `sessionCounter`.
 */
export function createTtsCoordinator({
  onStateChange,
  neuralProvider = createNeuralTtsProvider(),
  browserProvider = createBrowserTtsProvider(),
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

  const speakWithBrowserFromIndex = (
    segments,
    startIndex,
    messageId,
    style,
    languageId,
    sessionId,
    noticeMessage
  ) => {
    if (sessionId !== sessionCounter) return;

    emitState({
      loadingMessageId: null,
      activeProvider: 'browser',
      activeStyle: style,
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
        languageId,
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
      playBrowserStep(startIndex);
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
      activeVoice: resolveNeuralVoice(lang),
    });

    const playNeuralStep = async (idx) => {
      if (sessionId !== sessionCounter) return;
      if (idx >= segments.length) {
        cleanupPlayback();
        emitState({
          speakingMessageId: null,
          loadingMessageId: null,
        });
        return;
      }

      const segment = segments[idx];

      if (idx + 1 < segments.length) {
        neuralProvider.prefetch(segments[idx + 1], lang);
      }

      try {
        const blob = await neuralProvider.fetchAudioBlob(segment, lang);
        if (sessionId !== sessionCounter) return;

        if (activeObjectUrl) {
          URL.revokeObjectURL(activeObjectUrl);
          activeObjectUrl = null;
        }

        const objectUrl = URL.createObjectURL(blob);
        activeObjectUrl = objectUrl;

        const audio = new Audio(objectUrl);
        activeAudio = audio;

        audio.onended = () => {
          if (sessionId !== sessionCounter) return;
          if (activeObjectUrl) {
            URL.revokeObjectURL(activeObjectUrl);
            activeObjectUrl = null;
          }
          activeAudio = null;

          if (segment.pauseAfterMs > 0 && idx + 1 < segments.length) {
            pauseTimer = setTimeout(() => {
              pauseTimer = null;
              playNeuralStep(idx + 1);
            }, segment.pauseAfterMs);
          } else {
            playNeuralStep(idx + 1);
          }
        };

        audio.onerror = () => {
          if (sessionId !== sessionCounter) return;
          cleanupPlayback();
          speakWithBrowserFromIndex(
            segments,
            idx,
            messageId,
            resolvedStyle,
            lang,
            sessionId,
            msgs.FALLBACK_NOTICE
          );
        };

        emitState({
          loadingMessageId: null,
          speakingMessageId: messageId,
          activeStyle: segment.style,
        });

        await audio.play();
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

        speakWithBrowserFromIndex(
          segments,
          idx,
          messageId,
          resolvedStyle,
          lang,
          sessionId,
          msgs.FALLBACK_NOTICE
        );
      }
    };

    playNeuralStep(0);
  };

  return {
    speak,
    stop,
    refreshBrowserVoices: browserProvider.refreshVoices,
  };
}

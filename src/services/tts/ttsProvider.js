import { buildSpeechSegments } from './speechFormatter.js';
import { classifySpeechStyle, SPEECH_STYLES } from './speechStyle.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import {
  BROWSER_TTS_MESSAGES,
  createBrowserTtsProvider,
} from './browserTtsProvider.js';

/**
 * Provider-independent TTS Coordinator.
 * - Uses `neuralTtsProvider` (`/api/tts` te-IN-ShrutiNeural with sentence-level SSML prosody)
 *   for natural, expressive Telugu speech and prefetches upcoming segments for low latency.
 * - Falls back cleanly to `browserTtsProvider` if the neural provider is unavailable.
 * - Strictly prevents overlapping audio via monotonic `sessionCounter`.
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

    // Short delay after cancel() avoids Chrome dropping the first utterance
    pauseTimer = setTimeout(() => {
      pauseTimer = null;
      playBrowserStep(startIndex);
    }, 55);
  };

  const speak = async (
    messageId,
    text,
    {
      style = null,
      intent = 'GENERAL_AGRICULTURE',
      isConversationComplete = false,
      isFinalGuidance = false,
    } = {}
  ) => {
    if (!text) return;

    stop();
    const sessionId = sessionCounter;

    const resolvedStyle =
      style ||
      classifySpeechStyle({
        intent,
        voiceText: text,
        isConversationComplete,
        isFinalGuidance,
      }) ||
      SPEECH_STYLES.FRIENDLY;

    const segments = buildSpeechSegments(text, resolvedStyle);
    if (segments.length === 0) return;

    emitState({
      ttsNotice: null,
      activeStyle: resolvedStyle,
      loadingMessageId: messageId,
      activeProvider: 'neural',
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

      // Prefetch next segment immediately to eliminate gaps between thoughts
      if (idx + 1 < segments.length) {
        neuralProvider.prefetch(segments[idx + 1]);
      }

      try {
        const blob = await neuralProvider.fetchAudioBlob(segment);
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
            sessionId,
            BROWSER_TTS_MESSAGES.FALLBACK_NOTICE
          );
        };

        emitState({
          loadingMessageId: null,
          speakingMessageId: messageId,
          activeProvider: 'neural',
        });

        await audio.play();
      } catch (err) {
        if (err?.name === 'AbortError' || sessionId !== sessionCounter) {
          return;
        }

        if (err?.name === 'NotAllowedError') {
          cleanupPlayback();
          emitState({
            loadingMessageId: null,
            speakingMessageId: null,
            ttsNotice: BROWSER_TTS_MESSAGES.AUTOPLAY_BLOCKED,
          });
          return;
        }

        // Neural provider unavailable -> fallback transparently to browser SpeechSynthesis
        cleanupPlayback();
        speakWithBrowserFromIndex(
          segments,
          idx,
          messageId,
          resolvedStyle,
          sessionId,
          BROWSER_TTS_MESSAGES.FALLBACK_NOTICE
        );
      }
    };

    await playNeuralStep(0);
  };

  return {
    isBrowserSupported: browserProvider.isSupported,
    refreshBrowserVoices: browserProvider.refreshVoices,
    speak,
    stop,
  };
}

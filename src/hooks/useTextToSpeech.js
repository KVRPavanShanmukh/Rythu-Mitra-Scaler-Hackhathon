import { useCallback, useEffect, useRef, useState } from 'react';
import { createTtsCoordinator } from '../services/tts/ttsProvider.js';
import { buildSpeechSegments } from '../services/tts/speechFormatter.js';
import {
  classifySpeechStyle,
  SPEECH_STYLES,
} from '../services/tts/speechStyle.js';
import {
  BROWSER_TTS_MESSAGES,
  selectBestTeluguVoice,
} from '../services/tts/browserTtsProvider.js';

export { buildSpeechSegments, classifySpeechStyle, selectBestTeluguVoice, SPEECH_STYLES };
export const TTS_MESSAGES = BROWSER_TTS_MESSAGES;

/**
 * React hook wrapping the provider-independent expressive Telugu TTS coordinator
 * (Neural `te-IN-ShrutiNeural` with SSML prosody + Browser `SpeechSynthesis` fallback).
 */
export function useTextToSpeech() {
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [loadingMessageId, setLoadingMessageId] = useState(null);
  const [activeStyle, setActiveStyle] = useState(null);
  const [activeProvider, setActiveProvider] = useState('neural');
  const [ttsNotice, setTtsNotice] = useState(null);

  const isMountedRef = useRef(true);
  const coordinatorRef = useRef(null);

  if (!coordinatorRef.current) {
    coordinatorRef.current = createTtsCoordinator({
      onStateChange: (patch) => {
        if (!isMountedRef.current) return;
        if ('speakingMessageId' in patch) {
          setSpeakingMessageId(patch.speakingMessageId);
        }
        if ('loadingMessageId' in patch) {
          setLoadingMessageId(patch.loadingMessageId);
        }
        if ('activeStyle' in patch) {
          setActiveStyle(patch.activeStyle);
        }
        if ('activeProvider' in patch) {
          setActiveProvider(patch.activeProvider);
        }
        if ('ttsNotice' in patch) {
          setTtsNotice(patch.ttsNotice);
        }
      },
    });
  }

  useEffect(() => {
    isMountedRef.current = true;
    const coordinator = coordinatorRef.current;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      coordinator.refreshBrowserVoices();
      window.speechSynthesis.addEventListener?.(
        'voiceschanged',
        coordinator.refreshBrowserVoices
      );
    }

    return () => {
      isMountedRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.(
          'voiceschanged',
          coordinator.refreshBrowserVoices
        );
      }
      coordinator.stop();
    };
  }, []);

  const stop = useCallback(() => {
    coordinatorRef.current?.stop();
  }, []);

  const speak = useCallback(
    (
      messageId,
      text,
      {
        autoTriggered = false,
        forceReplay = false,
        style = null,
        intent = 'GENERAL_AGRICULTURE',
        isConversationComplete = false,
        isFinalGuidance = false,
      } = {}
    ) => {
      if (!text) return;

      if (
        !autoTriggered &&
        !forceReplay &&
        (speakingMessageId === messageId || loadingMessageId === messageId)
      ) {
        coordinatorRef.current?.stop();
        return;
      }

      coordinatorRef.current?.speak(messageId, text, {
        style,
        intent,
        isConversationComplete,
        isFinalGuidance,
      });
    },
    [loadingMessageId, speakingMessageId]
  );

  return {
    isSupported: true,
    speakingMessageId,
    loadingMessageId,
    activeStyle,
    activeProvider,
    ttsNotice,
    speak,
    stop,
  };
}

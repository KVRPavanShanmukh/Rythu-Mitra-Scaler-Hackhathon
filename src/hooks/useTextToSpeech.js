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
  selectBestVoiceForLanguage,
} from '../services/tts/browserTtsProvider.js';
import { getVoiceProfile } from '../services/tts/voiceRegistry.js';

export {
  buildSpeechSegments,
  classifySpeechStyle,
  selectBestTeluguVoice,
  selectBestVoiceForLanguage,
  getVoiceProfile,
  SPEECH_STYLES,
};
export const TTS_MESSAGES = BROWSER_TTS_MESSAGES;

/**
 * React hook wrapping the multilingual TTS coordinator.
 */
export function useTextToSpeech({ defaultLanguageId = 'en' } = {}) {
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [loadingMessageId, setLoadingMessageId] = useState(null);
  const [activeStyle, setActiveStyle] = useState(null);
  const [activeProvider, setActiveProvider] = useState('neural');
  const [activeVoice, setActiveVoice] = useState(
    getVoiceProfile(defaultLanguageId).providers.neural.voiceName
  );
  const [ttsNotice, setTtsNotice] = useState(null);

  const isMountedRef = useRef(true);
  const coordinatorRef = useRef(null);
  const defaultLangRef = useRef(defaultLanguageId);
  defaultLangRef.current = defaultLanguageId;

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
        if ('activeVoice' in patch) {
          setActiveVoice(patch.activeVoice);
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
        languageId = null,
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
        stop();
        return;
      }

      coordinatorRef.current?.speak(messageId, text, {
        languageId: languageId || defaultLangRef.current,
        style,
        intent,
        isConversationComplete,
        isFinalGuidance,
      });
    },
    [loadingMessageId, speakingMessageId, stop]
  );

  return {
    isSupported: true,
    speakingMessageId,
    loadingMessageId,
    activeStyle,
    activeProvider,
    activeVoice,
    ttsNotice,
    speak,
    stop,
  };
}

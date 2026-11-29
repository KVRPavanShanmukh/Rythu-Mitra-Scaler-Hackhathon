import { useCallback, useEffect, useRef, useState } from 'react';
import { ConversationArea } from './components/ConversationArea';
import { FallbackTextInput } from './components/FallbackTextInput';
import { Header } from './components/Header';
import { MicButton } from './components/MicButton';
import { RecordingStatus } from './components/RecordingStatus';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { getAgriculturalAdvice } from './services/agriAssistant';

function createMessageId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function App() {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const responseTimerRef = useRef(null);
  const messagesRef = useRef([]);
  messagesRef.current = messages;

  const {
    isSupported: isSpeechSupported,
    isListening,
    interimTranscript,
    error: micError,
    clearError: clearMicError,
    startListening,
    stopListening,
  } = useSpeechRecognition();

  const {
    speakingMessageId,
    ttsNotice,
    speak,
    stop: stopSpeaking,
  } = useTextToSpeech();

  const handleFarmerMessage = useCallback(
    (farmerText) => {
      const cleaned = farmerText.trim();
      if (!cleaned) return;

      stopSpeaking();
      clearMicError();

      const farmerMsg = {
        id: createMessageId('farmer'),
        sender: 'farmer',
        text: cleaned,
      };

      const historySnapshot = messagesRef.current;

      setMessages((prev) => [...prev, farmerMsg]);
      setIsProcessing(true);

      if (responseTimerRef.current) {
        clearTimeout(responseTimerRef.current);
      }

      responseTimerRef.current = setTimeout(() => {
        const advice = getAgriculturalAdvice(cleaned, historySnapshot);
        const aiMsg = {
          id: createMessageId('ai'),
          sender: 'ai',
          text: advice,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setIsProcessing(false);
      }, 450);
    },
    [clearMicError, stopSpeaking]
  );

  const handleToggleMic = useCallback(() => {
    if (isListening) {
      stopListening();
      return;
    }
    stopSpeaking();
    startListening(handleFarmerMessage);
  }, [
    handleFarmerMessage,
    isListening,
    startListening,
    stopListening,
    stopSpeaking,
  ]);

  const handleNewConversation = useCallback(() => {
    if (responseTimerRef.current) {
      clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }
    stopListening();
    stopSpeaking();
    clearMicError();
    setIsProcessing(false);
    setMessages([]);
  }, [clearMicError, stopListening, stopSpeaking]);

  useEffect(() => {
    return () => {
      if (responseTimerRef.current) {
        clearTimeout(responseTimerRef.current);
      }
    };
  }, []);

  const hasMessages = messages.length > 0;
  const shouldForceFallbackOpen = !isSpeechSupported || Boolean(micError);

  return (
    <div className="flex min-h-dvh flex-col bg-[#F4F9F4] text-[#13301E]">
      <Header
        onNewConversation={handleNewConversation}
        hasMessages={hasMessages}
      />

      <main className="flex flex-1 flex-col">
        {!hasMessages ? (
          <WelcomeScreen
            isListening={isListening}
            isProcessing={isProcessing}
            interimTranscript={interimTranscript}
            error={micError}
            onToggleMic={handleToggleMic}
          >
            <FallbackTextInput
              onSend={handleFarmerMessage}
              forceOpen={shouldForceFallbackOpen}
              disabled={isProcessing || isListening}
            />
          </WelcomeScreen>
        ) : (
          <>
            <ConversationArea
              messages={messages}
              isProcessing={isProcessing}
              speakingMessageId={speakingMessageId}
              onToggleSpeak={speak}
            />

            {ttsNotice && (
              <p className="px-4 pb-2 text-center text-xs font-medium text-[#991B1B]">
                {ttsNotice}
              </p>
            )}

            <footer className="sticky bottom-0 z-10 border-t border-[#D7E8DA] bg-white/95 px-4 py-4 backdrop-blur-sm sm:px-6">
              <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
                <p className="text-center text-sm font-medium text-[#2A4A36]">
                  మీ పంట సమస్యను తెలుగులో చెప్పండి
                </p>

                <RecordingStatus
                  isListening={isListening}
                  isProcessing={isProcessing}
                  interimTranscript={interimTranscript}
                  error={micError}
                />

                <MicButton
                  isListening={isListening}
                  isProcessing={isProcessing}
                  onToggle={handleToggleMic}
                  size="compact"
                />

                <FallbackTextInput
                  onSend={handleFarmerMessage}
                  forceOpen={shouldForceFallbackOpen}
                  disabled={isProcessing || isListening}
                />
              </div>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

export default App;

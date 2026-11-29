import { useEffect, useRef } from 'react';
import { Sprout } from 'lucide-react';
import { ChatBubble } from './ChatBubble';

export function ConversationArea({
  messages,
  isProcessing,
  speakingMessageId,
  onToggleSpeak,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  return (
    <section
      aria-label="సంభాషణ"
      className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isSpeaking={speakingMessageId === msg.id}
            onToggleSpeak={() => onToggleSpeak(msg.id, msg.text)}
          />
        ))}

        {isProcessing && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2.5 rounded-3xl rounded-bl-md border border-[#D7E8DA] bg-white px-5 py-3.5 text-sm font-medium text-[#4B6855] shadow-sm">
              <Sprout className="h-4 w-4 animate-pulse text-[#1B7A3E]" aria-hidden="true" />
              <span>రైతు మిత్ర ఆలోచిస్తోంది...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </section>
  );
}

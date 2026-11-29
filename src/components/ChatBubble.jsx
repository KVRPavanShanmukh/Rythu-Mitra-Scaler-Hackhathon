import { Sprout, User } from 'lucide-react';
import { SpeakerButton } from './SpeakerButton';

export function ChatBubble({ message, isSpeaking, onToggleSpeak }) {
  const isFarmer = message.sender === 'farmer';

  if (isFarmer) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl rounded-br-md bg-[#1B7A3E] px-5 py-3.5 text-white shadow-sm sm:max-w-[75%]">
          <div className="mb-1 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#D6F0DF]">
            <span>మీరు</span>
            <User className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <p className="text-base leading-relaxed sm:text-lg">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[92%] rounded-3xl rounded-bl-md border border-[#D7E8DA] bg-white px-5 py-4 text-[#13301E] shadow-sm sm:max-w-[80%]">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#1B7A3E]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F5EC]">
            <Sprout className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
          </span>
          <span>రైతు మిత్ర</span>
        </div>

        <p className="whitespace-pre-line text-base leading-relaxed text-[#13301E] sm:text-lg">
          {message.text}
        </p>

        <div className="mt-3 flex items-center justify-start border-t border-[#EDF5EE] pt-3">
          <SpeakerButton isSpeaking={isSpeaking} onToggle={onToggleSpeak} />
        </div>
      </div>
    </div>
  );
}

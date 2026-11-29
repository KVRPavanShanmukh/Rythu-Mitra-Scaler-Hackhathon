import { useState } from 'react';
import { Keyboard, Send } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';

/**
 * Text-input fallback for devices or browsers where
 * microphone voice recognition is unavailable or permission is denied.
 */
export function FallbackTextInput({
  languageId = 'en',
  onSend,
  forceOpen = false,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(forceOpen);
  const [text, setText] = useState('');
  const t = getTranslations(languageId);

  const visible = forceOpen || isOpen;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#4B6855] transition hover:bg-[#E8F5EC] hover:text-[#145E2F]"
      >
        <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t.fallbackInput.toggleBtn}</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-lg items-center gap-2 rounded-2xl border border-[#CBE2CF] bg-white p-1.5 shadow-xs"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t.fallbackInput.placeholder}
        disabled={disabled}
        aria-label={t.fallbackInput.inputAria}
        className="min-w-0 flex-1 rounded-xl bg-transparent px-3 py-2 text-sm text-[#13301E] placeholder-[#6B8574] focus:outline-none sm:text-base"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label={t.fallbackInput.sendAria}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B7A3E] text-white transition hover:bg-[#145E2F] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}

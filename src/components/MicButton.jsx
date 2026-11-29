import { Mic, Square } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';

export function MicButton({
  languageId = 'en',
  isListening,
  isProcessing,
  onToggle,
  size = 'large',
}) {
  const t = getTranslations(languageId);
  const isCompact = size === 'compact';
  const circleDimensions = isCompact
    ? 'h-20 w-20 sm:h-22 sm:w-22'
    : 'h-28 w-28 sm:h-32 sm:w-32';
  const iconDimensions = isCompact ? 'h-9 w-9' : 'h-12 w-12 sm:h-14 sm:w-14';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <>
            <span
              className={`animate-mic-ripple pointer-events-none absolute rounded-full bg-[#EF4444]/30 ${circleDimensions}`}
              aria-hidden="true"
            />
            <span
              className={`animate-mic-ripple-delayed pointer-events-none absolute rounded-full bg-[#EF4444]/20 ${circleDimensions}`}
              aria-hidden="true"
            />
          </>
        )}

        <button
          type="button"
          onClick={onToggle}
          disabled={isProcessing}
          aria-pressed={isListening}
          aria-label={isListening ? t.mic.stopAria : t.mic.startAria}
          className={`relative z-10 flex items-center justify-center rounded-full shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1B7A3E]/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${circleDimensions} ${
            isListening
              ? 'bg-[#DC2626] text-white ring-4 ring-[#FEE2E2] hover:bg-[#B91C1C]'
              : 'bg-[#1B7A3E] text-white ring-4 ring-[#D9EFE0] hover:bg-[#145E2F]'
          }`}
        >
          {isListening ? (
            <Square className="h-8 w-8 fill-current" aria-hidden="true" />
          ) : (
            <Mic className={iconDimensions} aria-hidden="true" />
          )}
        </button>
      </div>

      <span
        className={`text-center font-bold tracking-wide ${
          isCompact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
        } ${isListening ? 'text-[#B91C1C]' : 'text-[#145E2F]'}`}
      >
        {isListening ? t.mic.stop : t.mic.start}
      </span>
    </div>
  );
}

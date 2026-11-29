import { Loader2, Square, Volume2 } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';

export function SpeakerButton({
  languageId = 'en',
  isSpeaking,
  isLoading = false,
  onToggle,
  onReplay,
  onStop,
  prominent = false,
  replayLabel = null,
}) {
  const t = getTranslations(languageId);
  const label = replayLabel || t.speaker.listen;
  const heightClass = prominent
    ? 'min-h-[46px] px-4 py-2 text-sm sm:px-5 sm:text-base'
    : 'min-h-[44px] px-4 py-2 text-sm';

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] font-bold text-[#145E2F] ${heightClass}`}
      >
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        <span>{t.speaker.preparing}</span>
      </button>
    );
  }

  if (isSpeaking) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onStop || onToggle}
          aria-pressed="true"
          aria-label={t.speaker.stopAria}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#DC2626] font-bold text-white shadow-sm transition hover:bg-[#B91C1C] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${heightClass}`}
        >
          <Square className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
          <span>{t.speaker.stop}</span>
        </button>

        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            aria-label={t.speaker.replay}
            className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#CBE2CF] bg-white font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7A3E] ${heightClass}`}
          >
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.speaker.replay}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onReplay || onToggle}
      aria-pressed="false"
      aria-label={label}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#1B7A3E] font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7A3E] ${heightClass}`}
    >
      <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

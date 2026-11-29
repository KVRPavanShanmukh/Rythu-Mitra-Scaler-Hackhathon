import { AlertCircle, Loader2, Mic, RotateCcw } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';

export function RecordingStatus({
  languageId = 'en',
  isListening,
  isProcessing,
  interimTranscript,
  error,
  onRetry,
}) {
  const t = getTranslations(languageId);

  if (error) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2"
      >
        <div className="inline-flex max-w-md items-center gap-2 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-center text-sm font-semibold text-[#991B1B]">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-1.5 text-xs font-bold text-[#145E2F] shadow-xs transition hover:bg-[#E8F5EC]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.mic.retryBtn}</span>
          </button>
        )}
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] px-4 py-2 text-sm font-semibold text-[#145E2F]"
      >
        <Loader2 className="h-4 w-4 animate-spin text-[#1B7A3E]" aria-hidden="true" />
        <span>{t.mic.processingBadge}</span>
      </div>
    );
  }

  if (isListening) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-2"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-sm font-semibold text-[#B91C1C] shadow-xs">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
          </span>
          <span>{t.mic.listeningBadge}</span>
        </div>

        {interimTranscript && (
          <p className="max-w-md rounded-xl border border-[#D7E8DA] bg-white px-4 py-2 text-center text-sm text-[#13301E] shadow-xs">
            “{interimTranscript}”
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-[#D7E8DA] bg-white px-4 py-1.5 text-sm font-medium text-[#4B6855]"
    >
      <Mic className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
      <span>{t.mic.readyBadge}</span>
    </div>
  );
}

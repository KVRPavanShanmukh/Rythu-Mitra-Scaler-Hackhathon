import { CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { SpeakerButton } from './SpeakerButton';

/**
 * Shows live interim + confirmed Telugu speech while recording, and once stopped,
 * renders only confirmed final speech in an editable textarea for manual verification
 * and manual submission ("నిర్ధారించి పంపండి").
 */
export function SpokenDraftVerifier({
  draftText,
  interimTranscript = '',
  isListening,
  isProcessing,
  isVerifyingAudio,
  isLoadingAudio,
  onChangeDraft,
  onVerifyAudio,
  onClearDraft,
  onConfirmSend,
}) {
  const livePreview = [draftText, interimTranscript].filter(Boolean).join(' ').trim();

  if (!isListening && !draftText) {
    return null;
  }

  return (
    <div className="w-full rounded-2xl border-2 border-[#BFE0C7] bg-[#F7FBF8] p-4 text-left shadow-xs">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145E2F] sm:text-sm">
          {isListening ? (
            <>
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#DC2626]" />
              <span>వింటున్నాను... మీరు మాట్లాడుతున్నది ఇక్కడ కనిపిస్తుంది</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
              <span>సరిచూసుకోండి — అవసరమైతే మార్చి పంపండి</span>
            </>
          )}
        </span>
      </div>

      {isListening ? (
        <div className="min-h-[76px] rounded-xl border border-[#D7E8DA] bg-white px-3.5 py-3 text-base font-medium leading-relaxed text-[#13301E]">
          {livePreview ? (
            <span>{livePreview}</span>
          ) : (
            <span className="text-sm text-[#6B8574]">
              తెలుగులో మాట్లాడండి...
            </span>
          )}
        </div>
      ) : (
        <>
          <textarea
            rows={3}
            value={draftText}
            onChange={(e) => onChangeDraft(e.target.value)}
            aria-label="మీరు చెప్పిన మాటను సరిచూసుకోండి"
            className="w-full rounded-xl border border-[#CBE2CF] bg-white p-3 text-base font-medium leading-relaxed text-[#13301E] focus:border-[#1B7A3E] focus:outline-none"
          />

          <p className="mt-1.5 text-xs text-[#4B6855]">
            మాట సరైనదో లేదో “వినండి” నొక్కి విని చూడండి. సరిగ్గా ఉంటే “నిర్ధారించి పంపండి” నొక్కండి.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <SpeakerButton
              isSpeaking={isVerifyingAudio}
              isLoading={isLoadingAudio}
              onToggle={onVerifyAudio}
            />

            <button
              type="button"
              onClick={onClearDraft}
              disabled={isProcessing}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>చెరిపి మళ్లీ చెప్పు</span>
            </button>

            <button
              type="button"
              onClick={onConfirmSend}
              disabled={isProcessing || !draftText.trim()}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1B7A3E] px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.98] disabled:opacity-45 sm:text-base"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>నిర్ధారించి పంపండి</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

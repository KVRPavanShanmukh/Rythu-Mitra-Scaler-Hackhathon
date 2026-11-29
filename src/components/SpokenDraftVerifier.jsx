import { AlertTriangle, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { SpeakerButton } from './SpeakerButton';

/**
 * Displays live accumulating Telugu speech while recording continues, and lets
 * the farmer verify (read/listen/edit) and click "నిర్ధారించి పంపండి" to accept & send.
 */
export function SpokenDraftVerifier({
  draftText,
  interimTranscript = '',
  confidenceWarning = null,
  isListening,
  isProcessing,
  isVerifyingAudio,
  isLoadingAudio,
  onChangeDraft,
  onVerifyAudio,
  onClearDraft,
  onConfirmSend,
}) {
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
              <span>
                వింటున్నాను... మీరు మాట్లాడినది ఇక్కడ వస్తుంది. పూర్తయ్యాక “నిర్ధారించి పంపండి” నొక్కండి
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
              <span>సరిచూసుకోండి — అవసరమైతే మార్చి పంపండి</span>
            </>
          )}
        </span>
      </div>

      <textarea
        rows={3}
        value={draftText}
        onChange={(e) => onChangeDraft(e.target.value)}
        placeholder={
          isListening
            ? 'తెలుగులో మాట్లాడండి... మీరు చెప్పిన వాక్యం ఇక్కడ సిద్ధమవుతుంది.'
            : ''
        }
        aria-label="మీరు చెప్పిన మాటను సరిచూసుకోండి"
        className="w-full rounded-xl border border-[#CBE2CF] bg-white p-3 text-base font-medium leading-relaxed text-[#13301E] placeholder:text-sm placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:outline-none"
      />

      {isListening && interimTranscript && (
        <p className="mt-2 rounded-xl border border-[#D7E8DA] bg-white px-3 py-2 text-sm font-medium text-[#145E2F]">
          ఇప్పుడు మాట్లాడుతున్నది: “{interimTranscript}”
        </p>
      )}

      {confidenceWarning && (
        <div
          role="status"
          className="mt-2 flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{confidenceWarning}</span>
        </div>
      )}

      <p className="mt-1.5 text-xs text-[#4B6855]">
        {isListening
          ? 'మీరు ఆగినా రికార్డింగ్ ఆగదు. మాట సరిగ్గా ఉంటే “నిర్ధారించి పంపండి” నొక్కండి.'
          : 'మాట సరైనదో లేదో “వినండి” నొక్కి విని చూడండి. సరిగ్గా ఉంటే “నిర్ధారించి పంపండి” నొక్కండి.'}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        {draftText.trim() && (
          <SpeakerButton
            isSpeaking={isVerifyingAudio}
            isLoading={isLoadingAudio}
            onToggle={onVerifyAudio}
          />
        )}

        {(draftText.trim() || isListening) && (
          <button
            type="button"
            onClick={onClearDraft}
            disabled={isProcessing}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>చెరిపి మళ్లీ చెప్పు</span>
          </button>
        )}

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
    </div>
  );
}

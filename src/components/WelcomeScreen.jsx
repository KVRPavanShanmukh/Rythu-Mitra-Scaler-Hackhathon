import { Sprout } from 'lucide-react';
import { MicButton } from './MicButton';
import { RecordingStatus } from './RecordingStatus';
import { SpokenDraftVerifier } from './SpokenDraftVerifier';

export function WelcomeScreen({
  isListening,
  isProcessing,
  interimTranscript,
  draftText,
  confidenceWarning,
  error,
  isSpeechSupported,
  isVerifyingAudio,
  isLoadingVerifyAudio,
  onToggleMic,
  onRetryMic,
  onChangeDraft,
  onVerifyDraftAudio,
  onClearDraft,
  onConfirmSendDraft,
  children,
}) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-xl rounded-3xl border border-[#D7E8DA] bg-white px-6 py-8 text-center shadow-sm sm:px-10 sm:py-10">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1B7A3E] shadow-xs">
          <Sprout className="h-9 w-9" aria-hidden="true" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#13301E] sm:text-4xl">
          రైతు మిత్ర
        </h1>
        <p className="mt-2 text-lg font-semibold text-[#1B7A3E] sm:text-xl">
          మీ పంటకు మీ స్నేహితుడు
        </p>

        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-[#E3EFE5] bg-[#F6FBF7] px-4 py-3">
          <p className="text-base font-medium text-[#2A4A36] sm:text-lg">
            మీ పంట సమస్యను తెలుగులో చెప్పండి
          </p>
        </div>

        <div className="mt-7 flex flex-col items-center gap-4">
          <MicButton
            isListening={isListening}
            isProcessing={isProcessing}
            onToggle={onToggleMic}
            size="large"
          />

          <RecordingStatus
            isListening={isListening}
            isProcessing={isProcessing}
            interimTranscript={interimTranscript}
            error={
              error ||
              (!isSpeechSupported
                ? 'మీ బ్రౌజర్లో వాయిస్ సపోర్ట్ అందుబాటులో లేదు. దయచేసి టైప్ చేసి పంపండి.'
                : null)
            }
            onRetry={isSpeechSupported && error ? onRetryMic : undefined}
          />

          <SpokenDraftVerifier
            draftText={draftText}
            interimTranscript={interimTranscript}
            confidenceWarning={confidenceWarning}
            isListening={isListening}
            isProcessing={isProcessing}
            isVerifyingAudio={isVerifyingAudio}
            isLoadingAudio={isLoadingVerifyAudio}
            onChangeDraft={onChangeDraft}
            onVerifyAudio={onVerifyDraftAudio}
            onClearDraft={onClearDraft}
            onConfirmSend={onConfirmSendDraft}
          />
        </div>

        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}

import { Languages } from 'lucide-react';
import { getLanguageConfig } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';
import { MicButton } from './MicButton';
import { RecordingStatus } from './RecordingStatus';
import { RythuMitraLogo } from './RythuMitraLogo';
import { SpokenDraftVerifier } from './SpokenDraftVerifier';

export function WelcomeScreen({
  languageId = 'en',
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
  const t = getTranslations(languageId);
  const langCfg = getLanguageConfig(languageId);

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-xl rounded-3xl border border-[#D7E8DA] bg-white px-6 py-8 text-center shadow-sm sm:px-10 sm:py-10">
        <div className="mx-auto mb-4 flex justify-center">
          <RythuMitraLogo className="h-20 w-20 shadow-sm" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#13301E] sm:text-4xl">
          {t.appName}
        </h1>
        <p className="mt-2 text-lg font-semibold text-[#1B7A3E] sm:text-xl">
          {t.appTagline}
        </p>

        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-[#E3EFE5] bg-[#F6FBF7] px-4 py-3">
          <p className="text-base font-medium text-[#2A4A36] sm:text-lg">
            {t.welcome.promptHeading}
          </p>
          <p className="mt-1 text-xs text-[#4B6855]">{t.welcome.promptHint}</p>
        </div>

        <div className="mt-7 flex flex-col items-center gap-4">
          <MicButton
            languageId={languageId}
            isListening={isListening}
            isProcessing={isProcessing}
            onToggle={onToggleMic}
            size="large"
          />

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#F7FBF8] px-3.5 py-1 text-xs font-bold text-[#145E2F]">
            <Languages className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
            <span>
              {t.mic.expectingLangLabel(
                langCfg.nativeName,
                langCfg.speechRecognitionLang
              )}
            </span>
          </div>

          {isSpeechSupported && t.mic.speechPrivacyNote && (
            <p className="max-w-md text-[11px] leading-relaxed text-[#4B6855]">
              {t.mic.speechPrivacyNote}
            </p>
          )}

          <RecordingStatus
            languageId={languageId}
            isListening={isListening}
            isProcessing={isProcessing}
            interimTranscript={interimTranscript}
            error={error || (!isSpeechSupported ? t.mic.errors.UNSUPPORTED : null)}
            onRetry={isSpeechSupported && error ? onRetryMic : undefined}
          />

          <SpokenDraftVerifier
            languageId={languageId}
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

import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  ExternalLink,
  MessageSquareText,
  PlayCircle,
  RotateCcw,
  Sprout,
} from 'lucide-react';
import { FallbackTextInput } from './FallbackTextInput';
import { MicButton } from './MicButton';
import { RecordingStatus } from './RecordingStatus';
import { SpeakerButton } from './SpeakerButton';
import { SpokenDraftVerifier } from './SpokenDraftVerifier';
import { WelcomeScreen } from './WelcomeScreen';

export function VoiceAssistantView({
  activeExchange,
  slangLabel,
  isListening,
  isProcessing,
  interimTranscript,
  draftText,
  confidenceWarning,
  micError,
  isSpeechSupported,
  speakingMessageId,
  loadingMessageId,
  ttsNotice,
  isSavedToNotes,
  onToggleMic,
  onRetryMic,
  onChangeDraft,
  onClearDraft,
  onConfirmSendDraft,
  onSendText,
  onToggleSpeak,
  onReplaySpeak,
  onStopSpeak,
  onSaveToNotes,
  onNewConversation,
}) {
  const forceFallbackOpen = !isSpeechSupported || Boolean(micError);
  const verifyAudioId = 'draft-verify';

  if (!activeExchange && !isProcessing) {
    return (
      <WelcomeScreen
        isListening={isListening}
        isProcessing={isProcessing}
        interimTranscript={interimTranscript}
        draftText={draftText}
        confidenceWarning={confidenceWarning}
        error={micError}
        isSpeechSupported={isSpeechSupported}
        isVerifyingAudio={speakingMessageId === verifyAudioId}
        isLoadingVerifyAudio={loadingMessageId === verifyAudioId}
        onToggleMic={onToggleMic}
        onRetryMic={onRetryMic}
        onChangeDraft={onChangeDraft}
        onVerifyDraftAudio={() => onToggleSpeak(verifyAudioId, draftText)}
        onClearDraft={onClearDraft}
        onConfirmSendDraft={onConfirmSendDraft}
      >
        <FallbackTextInput
          onSend={onSendText}
          forceOpen={forceFallbackOpen}
          disabled={isProcessing || isListening}
        />
      </WelcomeScreen>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      {activeExchange && (
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Guidance Card (Displayed in farmer's slang; spoken in clear Telugu) */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="rounded-3xl border border-[#CBE2CF] bg-[#EBF6EE] px-5 py-4 shadow-xs">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145E2F]">
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                  <span>మీరు అడిగిన సమస్య</span>
                </span>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#1B7A3E] shadow-xs">
                  {activeExchange.cropLabel}
                </span>
              </div>
              <p className="text-base font-semibold leading-relaxed text-[#13301E] sm:text-lg">
                “{activeExchange.question}”
              </p>
            </div>

            <div className="rounded-3xl border-2 border-[#BFE0C7] bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF5EE] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B7A3E] text-white">
                    <Sprout className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#13301E] sm:text-lg">
                        రైతు మిత్ర సలహా
                      </h2>
                      {(activeExchange.slangLabel || slangLabel) && (
                        <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-bold text-[#145E2F]">
                          {activeExchange.slangLabel || slangLabel}
                        </span>
                      )}
                    </div>
                    {speakingMessageId === activeExchange.id && (
                      <p className="text-xs font-semibold text-[#1B7A3E]">
                        తెలుగులో వినిపిస్తోంది...
                      </p>
                    )}
                  </div>
                </div>

                <SpeakerButton
                  prominent
                  replayLabel="మళ్లీ వినండి"
                  isSpeaking={speakingMessageId === activeExchange.id}
                  isLoading={loadingMessageId === activeExchange.id}
                  onToggle={() =>
                    onToggleSpeak(
                      activeExchange.id,
                      activeExchange.voiceText || activeExchange.answer
                    )
                  }
                  onReplay={() =>
                    onReplaySpeak(
                      activeExchange.id,
                      activeExchange.voiceText || activeExchange.answer
                    )
                  }
                  onStop={onStopSpeak}
                />
              </div>

              <p className="whitespace-pre-line text-base leading-relaxed text-[#13301E] sm:text-lg">
                {activeExchange.answer}
              </p>

              {/* Free Visual Reference Links */}
              {Array.isArray(activeExchange.links) &&
                activeExchange.links.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-[#DCECE0] bg-[#F7FBF8] p-4">
                    <p className="mb-2.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                      చూసి సులభంగా అర్థం చేసుకోవడానికి ఉచిత లింకులు:
                    </p>
                    <div className="flex flex-col gap-2">
                      {activeExchange.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#D7E8DA] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#145E2F] transition hover:border-[#1B7A3E] hover:bg-[#E8F5EC] sm:text-sm"
                        >
                          <span className="flex items-center gap-2">
                            {link.type === 'video' ? (
                              <PlayCircle
                                className="h-4 w-4 shrink-0 text-[#DC2626]"
                                aria-hidden="true"
                              />
                            ) : (
                              <BookOpen
                                className="h-4 w-4 shrink-0 text-[#1B7A3E]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{link.title}</span>
                          </span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 text-[#4B6855]"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

              {ttsNotice && (
                <p className="mt-3 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                  {ttsNotice}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#EDF5EE] pt-4">
                <button
                  type="button"
                  onClick={() => onSaveToNotes(activeExchange)}
                  disabled={isSavedToNotes}
                  className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition sm:flex-none sm:text-base ${
                    isSavedToNotes
                      ? 'border border-[#BFE0C7] bg-[#E8F5EC] text-[#145E2F]'
                      : 'border border-[#CBE2CF] bg-[#F5FBF6] text-[#145E2F] hover:bg-[#E4F3E8] active:scale-[0.98]'
                  }`}
                >
                  {isSavedToNotes ? (
                    <>
                      <BookmarkCheck className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                      <span>నోట్స్‌లో సేవ్ అయింది</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                      <span>నోట్స్‌లో సేవ్ చేయండి</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Dedicated Manual-Send Voice Control Panel */}
          <div className="rounded-3xl border border-[#D7E8DA] bg-white p-5 text-center shadow-sm sm:p-6 lg:col-span-5">
            <p className="text-sm font-bold text-[#145E2F] sm:text-base">
              మరో సమస్య చెప్పాలనుకుంటున్నారా?
            </p>
            <p className="mt-1 text-xs text-[#4B6855] sm:text-sm">
              మాట్లాడి, మాట సరిచూసుకున్న తర్వాతే పంపండి
            </p>

            <div className="mt-5 flex flex-col items-center gap-4">
              <MicButton
                isListening={isListening}
                isProcessing={isProcessing}
                onToggle={onToggleMic}
                size="compact"
              />

              <RecordingStatus
                isListening={isListening}
                isProcessing={isProcessing}
                interimTranscript={interimTranscript}
                error={
                  micError ||
                  (!isSpeechSupported
                    ? 'మీ బ్రౌజర్లో వాయిస్ సపోర్ట్ అందుబాటులో లేదు. దయచేసి టైప్ చేసి పంపండి.'
                    : null)
                }
                onRetry={isSpeechSupported && micError ? onRetryMic : undefined}
              />

              <SpokenDraftVerifier
                draftText={draftText}
                interimTranscript={interimTranscript}
                confidenceWarning={confidenceWarning}
                isListening={isListening}
                isProcessing={isProcessing}
                isVerifyingAudio={speakingMessageId === verifyAudioId}
                isLoadingAudio={loadingMessageId === verifyAudioId}
                onChangeDraft={onChangeDraft}
                onVerifyAudio={() => onToggleSpeak(verifyAudioId, draftText)}
                onClearDraft={onClearDraft}
                onConfirmSend={onConfirmSendDraft}
              />

              <FallbackTextInput
                onSend={onSendText}
                forceOpen={forceFallbackOpen}
                disabled={isProcessing || isListening}
              />

              <button
                type="button"
                onClick={onNewConversation}
                className="mt-1 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>కొత్త సంభాషణ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {!activeExchange && isProcessing && (
        <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-3xl border border-[#D7E8DA] bg-white p-8 text-center shadow-sm">
          <RecordingStatus
            isListening={false}
            isProcessing
            interimTranscript=""
            error={null}
          />
          <p className="text-base font-semibold text-[#145E2F]">
            మీ పంట సమస్యకు సలహా సిద్ధమవుతోంది...
          </p>
        </div>
      )}
    </section>
  );
}

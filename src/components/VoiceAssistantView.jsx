import { useEffect, useRef } from 'react';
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
  activeConversation,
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
  onSelectOption,
  onToggleSpeak,
  onReplaySpeak,
  onStopSpeak,
  onSaveToNotes,
  onNewConversation,
}) {
  const forceFallbackOpen = !isSpeechSupported || Boolean(micError);
  const verifyAudioId = 'draft-verify';
  const latestCardRef = useRef(null);

  const turns = activeConversation?.turns || [];
  const latestTurn = turns[turns.length - 1] || null;

  useEffect(() => {
    if (latestTurn && latestCardRef.current) {
      latestCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [latestTurn?.id]);

  if (turns.length === 0 && !isProcessing) {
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
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Interactive Multi-Turn Guidance Thread */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {turns.map((turn, index) => {
            const isLatest = index === turns.length - 1;

            return (
              <div
                key={turn.id}
                ref={isLatest ? latestCardRef : undefined}
                className="flex flex-col gap-3"
              >
                {/* Farmer Message */}
                <div className="rounded-3xl border border-[#CBE2CF] bg-[#EBF6EE] px-5 py-3.5 shadow-xs">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145E2F]">
                      <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                      <span>మీరు</span>
                    </span>
                    {turn.cropLabel && (
                      <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#1B7A3E] shadow-xs">
                        {turn.cropLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-base font-semibold leading-relaxed text-[#13301E]">
                    “{turn.question}”
                  </p>
                </div>

                {/* Rythu Mitra Response */}
                <div
                  className={`rounded-3xl bg-white p-5 shadow-sm sm:p-6 ${
                    isLatest
                      ? 'border-2 border-[#BFE0C7]'
                      : 'border border-[#D7E8DA]'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF5EE] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B7A3E] text-white">
                        <Sprout className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[#13301E] sm:text-lg">
                            రైతు మిత్ర
                          </h2>
                          {(turn.slangLabel || slangLabel) && (
                            <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-bold text-[#145E2F]">
                              {turn.slangLabel || slangLabel}
                            </span>
                          )}
                        </div>
                        {speakingMessageId === turn.id && (
                          <p className="text-xs font-semibold text-[#1B7A3E]">
                            తెలుగులో వినిపిస్తోంది...
                          </p>
                        )}
                      </div>
                    </div>

                    <SpeakerButton
                      prominent={isLatest}
                      replayLabel="మళ్లీ వినండి"
                      isSpeaking={speakingMessageId === turn.id}
                      isLoading={loadingMessageId === turn.id}
                      onToggle={() =>
                        onToggleSpeak(turn.id, turn.voiceText || turn.answer, {
                          style: turn.speakingStyle,
                          intent: turn.intent,
                        })
                      }
                      onReplay={() =>
                        onReplaySpeak(turn.id, turn.voiceText || turn.answer, {
                          style: turn.speakingStyle,
                          intent: turn.intent,
                        })
                      }
                      onStop={onStopSpeak}
                    />
                  </div>

                  <p className="whitespace-pre-line text-base leading-relaxed text-[#13301E] sm:text-lg">
                    {turn.answer}
                  </p>

                  {/* Clickable Suggested Answer Options (shown on latest active turn) */}
                  {isLatest &&
                    Array.isArray(turn.options) &&
                    turn.options.length > 0 && (
                      <div className="mt-4 border-t border-[#EDF5EE] pt-4">
                        <p className="mb-2.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                          సమాధానం ఎంచుకోండి (లేదా మాట్లాడి / టైప్ చేసి చెప్పండి):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {turn.options.map((option) => (
                            <button
                              key={option}
                              type="button"
                              disabled={isProcessing}
                              onClick={() => onSelectOption(option)}
                              className="min-h-[44px] rounded-2xl border-2 border-[#CBE2CF] bg-[#F5FBF6] px-4 py-2 text-left text-sm font-bold text-[#145E2F] shadow-xs transition hover:border-[#1B7A3E] hover:bg-[#1B7A3E] hover:text-white active:scale-[0.98] disabled:opacity-50 sm:text-base"
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Official Government / Educational Reference Links */}
                  {isLatest &&
                    Array.isArray(turn.links) &&
                    turn.links.length > 0 && (
                      <div className="mt-5 rounded-2xl border border-[#DCECE0] bg-[#F7FBF8] p-4">
                        <p className="mb-2.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                          అధికారిక వెబ్సైట్లు మరియు సమాచార లింకులు:
                        </p>
                        <div className="flex flex-col gap-2.5">
                          {turn.links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-start justify-between gap-2 rounded-xl border border-[#D7E8DA] bg-white px-3.5 py-2.5 text-left transition hover:border-[#1B7A3E] hover:bg-[#E8F5EC]"
                            >
                              <div className="min-w-0">
                                <span className="flex items-center gap-2 text-xs font-bold text-[#145E2F] sm:text-sm">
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
                                {link.description && (
                                  <span className="mt-1 block text-xs text-[#4B6855]">
                                    {link.description}
                                  </span>
                                )}
                              </div>
                              <ExternalLink
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4B6855]"
                                aria-hidden="true"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  {isLatest && ttsNotice && (
                    <p className="mt-3 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                      {ttsNotice}
                    </p>
                  )}

                  {isLatest && (
                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#EDF5EE] pt-4">
                      <button
                        type="button"
                        onClick={() => onSaveToNotes(activeConversation)}
                        disabled={isSavedToNotes}
                        className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition sm:flex-none sm:text-base ${
                          isSavedToNotes
                            ? 'border border-[#BFE0C7] bg-[#E8F5EC] text-[#145E2F]'
                            : 'border border-[#CBE2CF] bg-[#F5FBF6] text-[#145E2F] hover:bg-[#E4F3E8] active:scale-[0.98]'
                        }`}
                      >
                        {isSavedToNotes ? (
                          <>
                            <BookmarkCheck
                              className="h-5 w-5 text-[#1B7A3E]"
                              aria-hidden="true"
                            />
                            <span>నోట్స్లో సేవ్ అయింది</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus
                              className="h-5 w-5 text-[#1B7A3E]"
                              aria-hidden="true"
                            />
                            <span>నోట్స్లో సేవ్ చేయండి</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isProcessing && (
            <div className="rounded-3xl border border-[#D7E8DA] bg-white p-5 text-center shadow-xs">
              <RecordingStatus
                isListening={false}
                isProcessing
                interimTranscript=""
                error={null}
              />
            </div>
          )}
        </div>

        {/* Dedicated Continuous Voice & Manual-Send Panel */}
        <div className="rounded-3xl border border-[#D7E8DA] bg-white p-5 text-center shadow-sm sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <p className="text-sm font-bold text-[#145E2F] sm:text-base">
            మాట్లాడి లేదా టైప్ చేసి సమాధానం చెప్పండి
          </p>
          <p className="mt-1 text-xs text-[#4B6855] sm:text-sm">
            రికార్డింగ్ మీ నిర్ణయం వరకు కొనసాగుతుంది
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
    </section>
  );
}

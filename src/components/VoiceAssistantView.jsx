import { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  ExternalLink,
  Languages,
  MessageSquarePlus,
  MessageSquareText,
  Mic,
  MicOff,
  PlayCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { getLanguageConfig } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';
import { FallbackTextInput } from './FallbackTextInput';
import { MicButton } from './MicButton';
import { RecordingStatus } from './RecordingStatus';
import { RythuMitraLogo } from './RythuMitraLogo';
import { SpeakerButton } from './SpeakerButton';
import { SpokenDraftVerifier } from './SpokenDraftVerifier';
import { WelcomeScreen } from './WelcomeScreen';

export function VoiceAssistantView({
  languageId = 'en',
  activeConversation,
  regionLabel,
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
  const customInputRef = useRef(null);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');

  const t = getTranslations(languageId);
  const langCfg = getLanguageConfig(languageId);
  const turns = activeConversation?.turns || [];
  const latestTurn = turns[turns.length - 1] || null;

  useEffect(() => {
    setIsCustomOpen(false);
    setCustomText('');
  }, [activeConversation?.id, turns.length]);

  useEffect(() => {
    if (isCustomOpen && customInputRef.current) {
      customInputRef.current.focus();
    }
  }, [isCustomOpen]);

  useEffect(() => {
    if (latestTurn && latestCardRef.current) {
      latestCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [latestTurn?.id]);

  if (turns.length === 0 && !isProcessing) {
    return (
      <WelcomeScreen
        languageId={languageId}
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
        onVerifyDraftAudio={() =>
          onToggleSpeak(verifyAudioId, draftText, { languageId })
        }
        onClearDraft={onClearDraft}
        onConfirmSendDraft={onConfirmSendDraft}
      >
        <FallbackTextInput
          languageId={languageId}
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
            const turnLangId =
              turn.languageId || activeConversation?.languageId || languageId;
            const turnLangCfg = getLanguageConfig(turnLangId);
            const turnT = getTranslations(turnLangId);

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
                      <span>{t.assistantView.farmerLabel}</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {turn.isCustomQuestion && (
                        <span className="rounded-full border border-[#BFE0C7] bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#145E2F]">
                          {t.customQuestion.customBadge}
                        </span>
                      )}
                      {turn.cropLabel && (
                        <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#1B7A3E] shadow-xs">
                          {turn.cropLabel}
                        </span>
                      )}
                    </div>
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
                      <RythuMitraLogo className="h-9 w-9 shrink-0 shadow-xs" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[#13301E] sm:text-lg">
                            {turnT.assistantView.assistantLabel}
                          </h2>
                          <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-bold text-[#145E2F]">
                            {turnT.assistantView.languageBadge(
                              turnLangCfg.nativeName,
                              turn.slangLabel || regionLabel
                            )}
                          </span>
                        </div>
                        {speakingMessageId === turn.id && (
                          <p className="text-xs font-semibold text-[#1B7A3E]">
                            {t.speaker.speakingPrefix(turnLangCfg.nativeName)}
                          </p>
                        )}
                      </div>
                    </div>

                    <SpeakerButton
                      languageId={languageId}
                      prominent={isLatest}
                      replayLabel={t.speaker.replay}
                      isSpeaking={speakingMessageId === turn.id}
                      isLoading={loadingMessageId === turn.id}
                      onToggle={() =>
                        onToggleSpeak(turn.id, turn.voiceText || turn.answer, {
                          languageId: turnLangId,
                          style: turn.speakingStyle,
                          intent: turn.intent,
                        })
                      }
                      onReplay={() =>
                        onReplaySpeak(turn.id, turn.voiceText || turn.answer, {
                          languageId: turnLangId,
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

                  {isLatest &&
                    Array.isArray(turn.options) &&
                    turn.options.length > 0 && (
                      <div className="mt-4 border-t border-[#EDF5EE] pt-4">
                        <p className="mb-2.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                          {turnT.assistantView.chooseOptionHint}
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

                  {isLatest && (
                    <div className="mt-4 border-t border-dashed border-[#D7E8DA] pt-4">
                      {!isCustomOpen ? (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => setIsCustomOpen(true)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-dashed border-[#86EFAC] bg-[#F0FDF4] px-4 py-2 text-sm font-bold text-[#145E2F] transition hover:border-[#1B7A3E] hover:bg-[#DCFCE7] disabled:opacity-50 sm:text-base"
                        >
                          <MessageSquarePlus className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                          <span>{t.customQuestion.triggerBtn}</span>
                        </button>
                      ) : (
                        <div className="rounded-2xl border-2 border-[#86EFAC] bg-[#F4FBF6] p-4 shadow-xs">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                              <MessageSquarePlus className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                              <span>{t.customQuestion.title}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsCustomOpen(false)}
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[#4B6855] transition hover:bg-white hover:text-[#145E2F]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.customQuestion.closeBtn}</span>
                            </button>
                          </div>

                          <p className="mb-3 text-xs text-[#4B6855] sm:text-sm">
                            {t.customQuestion.hint}
                          </p>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const trimmed = customText.trim();
                              if (!trimmed || isProcessing || isListening) return;
                              setCustomText('');
                              onSendText(trimmed, { isCustomQuestion: true });
                            }}
                            className="flex flex-col gap-2 sm:flex-row sm:items-center"
                          >
                            <input
                              ref={customInputRef}
                              type="text"
                              value={customText}
                              onChange={(e) => setCustomText(e.target.value)}
                              placeholder={t.customQuestion.placeholder}
                              disabled={isProcessing || isListening}
                              aria-label={t.customQuestion.inputAria}
                              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-white px-3.5 py-2 text-sm text-[#13301E] placeholder-[#6B8574] focus:border-[#1B7A3E] focus:outline-none sm:text-base"
                            />
                            <div className="flex items-center gap-2">
                              {isSpeechSupported && (
                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={onToggleMic}
                                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition disabled:opacity-50 ${
                                    isListening
                                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                                      : 'border-[#CBE2CF] bg-white text-[#145E2F] hover:bg-[#E8F5EC]'
                                  }`}
                                >
                                  {isListening ? (
                                    <MicOff className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <Mic className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                                  )}
                                  <span>
                                    {isListening
                                      ? t.customQuestion.stopSpeakBtn
                                      : t.customQuestion.speakBtn}
                                  </span>
                                </button>
                              )}
                              <button
                                type="submit"
                                disabled={isProcessing || isListening || !customText.trim()}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1B7A3E] px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#145E2F] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                <Send className="h-4 w-4" aria-hidden="true" />
                                <span>{t.customQuestion.sendBtn}</span>
                              </button>
                            </div>
                          </form>

                          {(isListening || Boolean(draftText.trim())) && (
                            <div className="mt-3">
                              <SpokenDraftVerifier
                                languageId={languageId}
                                draftText={draftText}
                                interimTranscript={interimTranscript}
                                confidenceWarning={confidenceWarning}
                                isListening={isListening}
                                isProcessing={isProcessing}
                                isVerifyingAudio={speakingMessageId === verifyAudioId}
                                isLoadingAudio={loadingMessageId === verifyAudioId}
                                onChangeDraft={onChangeDraft}
                                onVerifyAudio={() =>
                                  onToggleSpeak(verifyAudioId, draftText, { languageId })
                                }
                                onClearDraft={onClearDraft}
                                onConfirmSend={() =>
                                  onConfirmSendDraft({ isCustomQuestion: true })
                                }
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {isLatest &&
                    Array.isArray(turn.links) &&
                    turn.links.length > 0 && (
                      <div className="mt-5 rounded-2xl border border-[#DCECE0] bg-[#F7FBF8] p-4">
                        <p className="mb-2.5 text-xs font-bold text-[#145E2F] sm:text-sm">
                          {turnT.assistantView.officialLinksTitle}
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
                            <span>{t.assistantView.savedToNotesBtn}</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus
                              className="h-5 w-5 text-[#1B7A3E]"
                              aria-hidden="true"
                            />
                            <span>{t.assistantView.saveToNotesBtn}</span>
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
                languageId={languageId}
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
            {t.assistantView.sidePanelTitle}
          </p>
          <p className="mt-1 text-xs text-[#4B6855] sm:text-sm">
            {t.assistantView.sidePanelSub}
          </p>

          <div className="mt-5 flex flex-col items-center gap-4">
            <MicButton
              languageId={languageId}
              isListening={isListening}
              isProcessing={isProcessing}
              onToggle={onToggleMic}
              size="compact"
            />

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#F7FBF8] px-3 py-1 text-xs font-bold text-[#145E2F]">
              <Languages className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
              <span>
                {t.mic.expectingLangLabel(
                  langCfg.nativeName,
                  langCfg.speechRecognitionLang
                )}
              </span>
            </div>

            {isSpeechSupported && t.mic.speechPrivacyNote && (
              <p className="text-[11px] leading-relaxed text-[#4B6855]">
                {t.mic.speechPrivacyNote}
              </p>
            )}

            <RecordingStatus
              languageId={languageId}
              isListening={isListening}
              isProcessing={isProcessing}
              interimTranscript={interimTranscript}
              error={micError || (!isSpeechSupported ? t.mic.errors.UNSUPPORTED : null)}
              onRetry={isSpeechSupported && micError ? onRetryMic : undefined}
            />

            {!(isCustomOpen && (isListening || Boolean(draftText.trim()))) && (
              <SpokenDraftVerifier
                languageId={languageId}
                draftText={draftText}
                interimTranscript={interimTranscript}
                confidenceWarning={confidenceWarning}
                isListening={isListening}
                isProcessing={isProcessing}
                isVerifyingAudio={speakingMessageId === verifyAudioId}
                isLoadingAudio={loadingMessageId === verifyAudioId}
                onChangeDraft={onChangeDraft}
                onVerifyAudio={() =>
                  onToggleSpeak(verifyAudioId, draftText, { languageId })
                }
                onClearDraft={onClearDraft}
                onConfirmSend={onConfirmSendDraft}
              />
            )}

            <FallbackTextInput
              languageId={languageId}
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
              <span>{t.assistantView.newChatBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

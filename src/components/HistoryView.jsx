import {
  BookmarkCheck,
  BookmarkPlus,
  History,
  Info,
  Mic,
  Trash2,
} from 'lucide-react';
import { getLanguageConfig } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';
import {
  formatLocalizedTimestamp,
  getIntentLabel,
  normalizeConversationRecord,
} from '../utils/storage';
import { SpeakerButton } from './SpeakerButton';

export function HistoryView({
  languageId = 'en',
  historyItems,
  savedSourceIds,
  speakingMessageId,
  loadingMessageId,
  ttsNotice,
  onToggleSpeak,
  onReplaySpeak,
  onStopSpeak,
  onSaveToNotes,
  onContinueTopic,
  onClearHistory,
  onGoToSpeak,
}) {
  const t = getTranslations(languageId);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#D7E8DA] bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#13301E]">
            <History className="h-6 w-6 text-[#1B7A3E]" aria-hidden="true" />
            <span>{t.history.title}</span>
          </h2>
          <p className="mt-0.5 text-sm text-[#4B6855]">{t.history.subtitle}</p>
        </div>

        {historyItems.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-1.5 text-sm font-semibold text-[#991B1B] transition hover:bg-[#FEE2E2]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.history.clearAllBtn}</span>
          </button>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2.5 text-xs font-medium text-[#4B6855]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
        <span>{t.history.localNotice}</span>
      </div>

      {ttsNotice && (
        <div
          role="status"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
        >
          {ttsNotice}
        </div>
      )}

      {historyItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-[#D7E8DA] bg-white px-6 py-12 text-center shadow-sm">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1B7A3E]">
            <History className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-[#13301E]">
            {t.history.emptyTitle}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#4B6855]">
            {t.history.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onGoToSpeak}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1B7A3E] px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F]"
          >
            <Mic className="h-5 w-5" aria-hidden="true" />
            <span>{t.history.speakNowBtn}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {historyItems.map((rawItem) => {
            const conv = normalizeConversationRecord(rawItem);
            if (!conv) return null;

            const convLang = conv.languageId || languageId;
            const convLangCfg = getLanguageConfig(convLang);
            const convT = getTranslations(convLang);
            const turns = conv.turns || [];
            const firstTurn = turns[0] || {};
            const latestTurn = turns[turns.length - 1] || firstTurn;
            const isSaved = savedSourceIds.has(conv.id);
            const speakId = `history-${conv.id}`;

            return (
              <article
                key={conv.id}
                className="rounded-3xl border border-[#D7E8DA] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#145E2F]">
                      {conv.cropLabel || convT.assistantView.assistantLabel}
                    </span>
                    <span className="rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-2.5 py-0.5 text-xs font-semibold text-[#4B6855]">
                      {getIntentLabel(conv.intent, languageId)} (
                      {t.history.questionsCount(turns.length)})
                    </span>
                    <span className="rounded-full border border-[#CBE2CF] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#1B7A3E]">
                      {t.history.originalLangTag(convLangCfg.nativeName)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#4B6855]">
                    {formatLocalizedTimestamp(
                      conv.updatedAt || conv.createdAt,
                      languageId
                    )}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F9F4] px-4 py-3">
                  <span className="block text-xs font-bold text-[#1B7A3E]">
                    {convT.history.firstQuestionLabel}
                  </span>
                  <p className="mt-0.5 text-base font-semibold text-[#13301E]">
                    {firstTurn.question}
                  </p>
                </div>

                <div className="mt-3 px-1">
                  <span className="block text-xs font-bold text-[#4B6855]">
                    {convT.history.latestAnswerLabel}
                  </span>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#13301E] sm:text-base">
                    {latestTurn.answer}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#EDF5EE] pt-4">
                  <SpeakerButton
                    languageId={languageId}
                    replayLabel={t.speaker.replay}
                    isSpeaking={speakingMessageId === speakId}
                    isLoading={loadingMessageId === speakId}
                    onToggle={() =>
                      onToggleSpeak(
                        speakId,
                        latestTurn.voiceText || latestTurn.answer,
                        { languageId: convLang, style: latestTurn.speakingStyle }
                      )
                    }
                    onReplay={() =>
                      onReplaySpeak(
                        speakId,
                        latestTurn.voiceText || latestTurn.answer,
                        { languageId: convLang, style: latestTurn.speakingStyle }
                      )
                    }
                    onStop={onStopSpeak}
                  />

                  <button
                    type="button"
                    onClick={() => onSaveToNotes(conv)}
                    disabled={isSaved}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${
                      isSaved
                        ? 'border border-[#BFE0C7] bg-[#E8F5EC] text-[#145E2F]'
                        : 'border border-[#CBE2CF] bg-white text-[#145E2F] hover:bg-[#E8F5EC]'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                        <span>{t.history.savedInNotes}</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                        <span>{t.history.saveNote}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onContinueTopic(conv)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {conv.isConversationComplete
                        ? t.history.openBtn
                        : t.history.continueBtn}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

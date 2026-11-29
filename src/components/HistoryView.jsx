import {
  BookmarkCheck,
  BookmarkPlus,
  History,
  Mic,
  Trash2,
} from 'lucide-react';
import { formatTeluguTimestamp } from '../utils/storage';
import { SpeakerButton } from './SpeakerButton';

export function HistoryView({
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
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#D7E8DA] bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#13301E]">
            <History className="h-6 w-6 text-[#1B7A3E]" aria-hidden="true" />
            <span>పాత సంభాషణల చరిత్ర</span>
          </h2>
          <p className="mt-0.5 text-sm text-[#4B6855]">
            మీరు ఇంతకుముందు అడిగిన పంట సమస్యలు మరియు రైతు మిత్ర సలహాలు
          </p>
        </div>

        {historyItems.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-1.5 text-sm font-semibold text-[#991B1B] transition hover:bg-[#FEE2E2]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>చరిత్ర తొలగించు</span>
          </button>
        )}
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
            ఇంకా పాత చరిత్ర లేదు
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#4B6855]">
            మీరు పంట సమస్య గురించి అడిగిన ప్రతి సలహా ఇక్కడ తెలుగులో భద్రపరచబడుతుంది.
          </p>
          <button
            type="button"
            onClick={onGoToSpeak}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1B7A3E] px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F]"
          >
            <Mic className="h-5 w-5" aria-hidden="true" />
            <span>ఇప్పుడే మాట్లాడండి</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {historyItems.map((item) => {
            const isSaved = savedSourceIds.has(item.id);
            const speakId = `history-${item.id}`;

            return (
              <article
                key={item.id}
                className="rounded-3xl border border-[#D7E8DA] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#145E2F]">
                    {item.cropLabel || 'పంట సలహా'}
                  </span>
                  <span className="text-xs font-medium text-[#4B6855]">
                    {formatTeluguTimestamp(item.createdAt)}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F9F4] px-4 py-3">
                  <span className="block text-xs font-bold text-[#1B7A3E]">
                    మీరు అడిగినది:
                  </span>
                  <p className="mt-0.5 text-base font-semibold text-[#13301E]">
                    {item.question}
                  </p>
                </div>

                <div className="mt-3 px-1">
                  <span className="block text-xs font-bold text-[#4B6855]">
                    రైతు మిత్ర సలహా:
                  </span>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#13301E] sm:text-base">
                    {item.answer}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#EDF5EE] pt-4">
                  <SpeakerButton
                    replayLabel="మళ్లీ వినండి"
                    isSpeaking={speakingMessageId === speakId}
                    isLoading={loadingMessageId === speakId}
                    onToggle={() =>
                      onToggleSpeak(speakId, item.voiceText || item.answer)
                    }
                    onReplay={() =>
                      onReplaySpeak(speakId, item.voiceText || item.answer)
                    }
                    onStop={onStopSpeak}
                  />

                  <button
                    type="button"
                    onClick={() => onSaveToNotes(item)}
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
                        <span>నోట్స్‌లో ఉంది</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                        <span>నోట్ చేసుకోండి</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onContinueTopic(item)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>తెరవండి</span>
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

import { useEffect, useState } from 'react';
import {
  Check,
  Info,
  Mic,
  NotebookPen,
  Pencil,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { getTranslations } from '../services/i18n/translations';
import { formatLocalizedTimestamp } from '../utils/storage';
import { SpeakerButton } from './SpeakerButton';

export function NotesView({
  languageId = 'en',
  notes,
  speakingMessageId,
  loadingMessageId,
  ttsNotice,
  onToggleSpeak,
  onReplaySpeak,
  onStopSpeak,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) {
  const t = getTranslations(languageId);
  const cropOptions = t.notes.cropTags;

  const [draftText, setDraftText] = useState('');
  const [selectedCrop, setSelectedCrop] = useState(cropOptions[0]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    setSelectedCrop(cropOptions[0]);
  }, [languageId, cropOptions]);

  const {
    isSupported: isVoiceNoteSupported,
    isListening: isDictating,
    interimTranscript: dictationInterim,
    transcript: dictationTranscript,
    error: dictationError,
    resetTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition({ languageId });

  useEffect(() => {
    if (dictationTranscript) {
      setDraftText(dictationTranscript);
    }
  }, [dictationTranscript]);

  const handleToggleDictate = () => {
    if (isDictating) {
      stopListening();
      return;
    }
    startListening(draftText);
  };

  const handleSaveNewNote = (e) => {
    e.preventDefault();
    if (isDictating) {
      stopListening();
    }
    const trimmed = draftText.trim();
    if (!trimmed) return;
    onAddNote({
      languageId,
      cropLabel: selectedCrop,
      text: trimmed,
      source: 'farmer',
    });
    setDraftText('');
    resetTranscript();
  };

  const handleStartEdit = (note) => {
    setEditingNoteId(note.id);
    setEditingText(note.text);
  };

  const handleConfirmEdit = (noteId) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    onUpdateNote(noteId, trimmed);
    setEditingNoteId(null);
    setEditingText('');
  };

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="rounded-3xl border border-[#D7E8DA] bg-white px-5 py-4 shadow-xs">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#13301E]">
          <NotebookPen className="h-6 w-6 text-[#1B7A3E]" aria-hidden="true" />
          <span>{t.notes.title}</span>
        </h2>
        <p className="mt-0.5 text-sm text-[#4B6855]">{t.notes.subtitle}</p>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2.5 text-xs font-medium text-[#4B6855]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
        <span>{t.notes.localNotice}</span>
      </div>

      {ttsNotice && (
        <div
          role="status"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
        >
          {ttsNotice}
        </div>
      )}

      <form
        onSubmit={handleSaveNewNote}
        className="rounded-3xl border border-[#CBE2CF] bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-base font-bold text-[#145E2F]">
            {t.notes.addTitle}
          </span>

          {isVoiceNoteSupported && (
            <button
              type="button"
              onClick={handleToggleDictate}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                isDictating
                  ? 'bg-[#DC2626] text-white shadow-sm'
                  : 'border border-[#CBE2CF] bg-[#E8F5EC] text-[#145E2F] hover:bg-[#D7EEDB]'
              }`}
            >
              {isDictating ? (
                <>
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{t.notes.dictateStop}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>{t.notes.dictateStart}</span>
                </>
              )}
            </button>
          )}
        </div>

        {isVoiceNoteSupported && t.mic.speechPrivacyNote && (
          <p className="mb-3 text-[11px] leading-relaxed text-[#4B6855]">
            {t.mic.speechPrivacyNote}
          </p>
        )}

        <div className="mb-3 flex flex-wrap gap-2">
          {cropOptions.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => setSelectedCrop(crop)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                selectedCrop === crop
                  ? 'bg-[#1B7A3E] text-white'
                  : 'border border-[#D7E8DA] bg-[#F7FBF8] text-[#145E2F] hover:bg-[#E8F5EC]'
              }`}
            >
              {crop}
            </button>
          ))}
        </div>

        {isDictating && (
          <p className="mb-2 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
            {t.notes.dictatingPrefix}{' '}
            {[dictationTranscript, dictationInterim].filter(Boolean).join(' ') ||
              t.notes.dictatingPrompt}
          </p>
        )}
        {dictationError && (
          <p className="mb-2 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
            {dictationError}
          </p>
        )}

        <textarea
          rows={3}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          placeholder={t.notes.placeholder}
          aria-label={t.notes.inputAria}
          className="w-full rounded-2xl border border-[#CBE2CF] bg-[#F8FCF9] p-3.5 text-base text-[#13301E] placeholder-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
        />

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!draftText.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1B7A3E] px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#145E2F] disabled:cursor-not-allowed disabled:opacity-45 sm:text-base"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.notes.saveBtn}</span>
          </button>
        </div>
      </form>

      {notes.length === 0 ? (
        <div className="rounded-3xl border border-[#D7E8DA] bg-white px-6 py-10 text-center shadow-xs">
          <p className="text-base font-bold text-[#13301E]">
            {t.notes.emptyTitle}
          </p>
          <p className="mt-1 text-sm text-[#4B6855]">{t.notes.emptyDesc}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {notes.map((note) => {
            const speakId = `note-${note.id}`;
            const isEditing = editingNoteId === note.id;
            const noteLang = note.languageId || languageId;

            return (
              <article
                key={note.id}
                className="rounded-3xl border border-[#D7E8DA] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#145E2F]">
                      {note.cropLabel || cropOptions[cropOptions.length - 1]}
                    </span>
                    <span className="rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-2.5 py-0.5 text-xs font-semibold text-[#4B6855]">
                      {note.source === 'ai' ? t.notes.aiSource : t.notes.farmerSource}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#4B6855]">
                    {formatLocalizedTimestamp(note.createdAt, languageId)}
                  </span>
                </div>

                {note.question && (
                  <p className="mb-2 rounded-xl bg-[#F4F9F4] px-3 py-2 text-xs font-semibold text-[#145E2F] sm:text-sm">
                    {t.notes.questionPrefix} {note.question}
                  </p>
                )}

                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      rows={4}
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full rounded-2xl border border-[#1B7A3E] bg-[#F8FCF9] p-3 text-base text-[#13301E] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirmEdit(note.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1B7A3E] px-4 py-1.5 text-sm font-bold text-white"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{t.notes.saveEditBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D7E8DA] bg-white px-4 py-1.5 text-sm font-semibold text-[#4B6855]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>{t.notes.cancelBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-line text-base leading-relaxed text-[#13301E]">
                    {note.text}
                  </p>
                )}

                {!isEditing && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#EDF5EE] pt-4">
                    <SpeakerButton
                      languageId={languageId}
                      replayLabel={t.speaker.replay}
                      isSpeaking={speakingMessageId === speakId}
                      isLoading={loadingMessageId === speakId}
                      onToggle={() =>
                        onToggleSpeak(speakId, note.voiceText || note.text, {
                          languageId: noteLang,
                        })
                      }
                      onReplay={() =>
                        onReplaySpeak(speakId, note.voiceText || note.text, {
                          languageId: noteLang,
                        })
                      }
                      onStop={onStopSpeak}
                    />

                    <button
                      type="button"
                      onClick={() => handleStartEdit(note)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span>{t.notes.editBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-sm font-semibold text-[#991B1B] transition hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t.notes.deleteBtn}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

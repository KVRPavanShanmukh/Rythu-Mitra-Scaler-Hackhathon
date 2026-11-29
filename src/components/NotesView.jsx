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
import { formatTeluguTimestamp } from '../utils/storage';
import { SpeakerButton } from './SpeakerButton';

const CROP_OPTIONS = ['వరి', 'మిర్చి', 'పత్తి', 'వేరుశనగ', 'మొక్కజొన్న', 'ఇతర'];

export function NotesView({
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
  const [draftText, setDraftText] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('వరి');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const {
    isSupported: isVoiceNoteSupported,
    isListening: isDictating,
    interimTranscript: dictationInterim,
    transcript: dictationTranscript,
    error: dictationError,
    resetTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition();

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
          <span>నా పంట నోట్స్</span>
        </h2>
        <p className="mt-0.5 text-sm text-[#4B6855]">
          రైతు మిత్ర చెప్పిన సలహాలు మరియు మీ పొలం పనుల వివరాలను ఇక్కడ భద్రపరచుకోండి
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2.5 text-xs font-medium text-[#4B6855]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
        <span>
          గమనిక: మీ నోట్స్ ఈ బ్రౌజర్ మరియు డివైజ్‌లో మాత్రమే సేవ్ అవుతాయి. వేరే డివైజ్‌లో లేదా బ్రౌజర్ డేటా తొలగిస్తే కనిపించవు.
        </span>
      </div>

      {ttsNotice && (
        <div
          role="status"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
        >
          {ttsNotice}
        </div>
      )}

      {/* Add Personal Voice or Text Note */}
      <form
        onSubmit={handleSaveNewNote}
        className="rounded-3xl border border-[#CBE2CF] bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-base font-bold text-[#145E2F]">
            కొత్త నోట్ రాయండి లేదా మాట్లాడండి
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
                  <span>రికార్డింగ్ ఆపండి</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>మాట్లాడి నోట్ రాయండి</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {CROP_OPTIONS.map((crop) => (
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
            వింటున్నాను...{' '}
            {[dictationTranscript, dictationInterim].filter(Boolean).join(' ') ||
              'మీ నోట్ తెలుగులో చెప్పండి'}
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
          placeholder="ఉదాహరణ: రేపు ఉదయం పొలంలో నీటి కాలువలు సరిచేయాలి..."
          aria-label="కొత్త నోట్ వివరాలు"
          className="w-full rounded-2xl border border-[#CBE2CF] bg-[#F8FCF9] p-3.5 text-base text-[#13301E] placeholder-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
        />

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!draftText.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1B7A3E] px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#145E2F] disabled:cursor-not-allowed disabled:opacity-45 sm:text-base"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>నోట్ సేవ్ చేయండి</span>
          </button>
        </div>
      </form>

      {/* Saved Notes List */}
      {notes.length === 0 ? (
        <div className="rounded-3xl border border-[#D7E8DA] bg-white px-6 py-10 text-center shadow-xs">
          <p className="text-base font-bold text-[#13301E]">
            ఇంకా నోట్స్ ఏమీ సేవ్ చేయలేదు
          </p>
          <p className="mt-1 text-sm text-[#4B6855]">
            “మాట్లాడండి” విభాగంలో రైతు మిత్ర సలహాపై ఉన్న “నోట్స్‌లో సేవ్ చేయండి” బటన్ నొక్కండి లేదా పైన కొత్త నోట్ రాయండి.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {notes.map((note) => {
            const speakId = `note-${note.id}`;
            const isEditing = editingNoteId === note.id;

            return (
              <article
                key={note.id}
                className="rounded-3xl border border-[#D7E8DA] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#145E2F]">
                      {note.cropLabel || 'పంట నోట్'}
                    </span>
                    <span className="rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-2.5 py-0.5 text-xs font-semibold text-[#4B6855]">
                      {note.source === 'ai' ? 'రైతు మిత్ర సలహా' : 'నా స్వంత నోట్'}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#4B6855]">
                    {formatTeluguTimestamp(note.createdAt)}
                  </span>
                </div>

                {note.question && (
                  <p className="mb-2 rounded-xl bg-[#F4F9F4] px-3 py-2 text-xs font-semibold text-[#145E2F] sm:text-sm">
                    ప్రశ్న: {note.question}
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
                        <span>మార్పు సేవ్ చేయి</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D7E8DA] bg-white px-4 py-1.5 text-sm font-semibold text-[#4B6855]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>రద్దు</span>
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
                      replayLabel="మళ్లీ వినండి"
                      isSpeaking={speakingMessageId === speakId}
                      isLoading={loadingMessageId === speakId}
                      onToggle={() =>
                        onToggleSpeak(speakId, note.voiceText || note.text)
                      }
                      onReplay={() =>
                        onReplaySpeak(speakId, note.voiceText || note.text)
                      }
                      onStop={onStopSpeak}
                    />

                    <button
                      type="button"
                      onClick={() => handleStartEdit(note)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span>మార్చండి</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-sm font-semibold text-[#991B1B] transition hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>తొలగించు</span>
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

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Sprout } from 'lucide-react';
import { FarmerSetupScreen } from './components/FarmerSetupScreen';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { ModeNavigation } from './components/ModeNavigation';
import { NotesView } from './components/NotesView';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { getAgriculturalAdviceWithMeta } from './services/agriAssistant';
import {
  fetchFarmerById,
  getSavedFarmerId,
  registerFarmer,
  setSavedFarmerId,
  updateFarmerProfile,
} from './services/farmerApi';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function App() {
  const [farmer, setFarmer] = useState(null);
  const [setupStep, setSetupStep] = useState('id'); // 'id' | 'region' | 'ready'
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isSetupBusy, setIsSetupBusy] = useState(false);
  const [setupError, setSetupError] = useState(null);
  const [reassignedFromId, setReassignedFromId] = useState(null);

  const [activeTab, setActiveTab] = useState('speak');
  const [activeExchange, setActiveExchange] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [notes, setNotes] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const responseTimerRef = useRef(null);
  const isProcessingRef = useRef(false);
  const lastSubmissionRef = useRef({ text: '', at: 0 });
  const sessionContextRef = useRef([]);
  const historyRef = useRef(historyItems);
  historyRef.current = historyItems;
  const farmerRef = useRef(farmer);
  farmerRef.current = farmer;

  const {
    isSupported: isSpeechSupported,
    isListening,
    interimTranscript,
    transcript: draftText,
    setTranscript: setDraftText,
    error: micError,
    confidenceWarning,
    clearError: clearMicError,
    resetTranscript,
    startListening,
    stopListening,
    retryListening,
  } = useSpeechRecognition();

  const {
    speakingMessageId,
    loadingMessageId,
    ttsNotice,
    speak,
    stop: stopSpeaking,
  } = useTextToSpeech();

  // Restore saved 5-6 digit Farmer ID from backend database on load
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const savedId = getSavedFarmerId();
      if (!savedId) {
        if (!cancelled) {
          setSetupStep('id');
          setIsBootstrapping(false);
        }
        return;
      }

      try {
        const loadedFarmer = await fetchFarmerById(savedId);
        if (cancelled) return;
        setFarmer(loadedFarmer);
        setHistoryItems(Array.isArray(loadedFarmer.history) ? loadedFarmer.history : []);
        setNotes(Array.isArray(loadedFarmer.notes) ? loadedFarmer.notes : []);
        setSetupStep(loadedFarmer.slangId ? 'ready' : 'region');
      } catch {
        if (!cancelled) {
          setSavedFarmerId('');
          setSetupStep('id');
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const syncToDatabase = useCallback((farmerId, updates) => {
    if (!farmerId) return;
    updateFarmerProfile(farmerId, updates).catch(() => {
      // Keep UI responsive even if temporary network error occurs
    });
  }, []);

  const handleRegisterRandom = useCallback(async () => {
    setSetupError(null);
    setReassignedFromId(null);
    setIsSetupBusy(true);
    try {
      const { farmer: created } = await registerFarmer();
      setSavedFarmerId(created.id);
      setFarmer(created);
      setHistoryItems([]);
      setNotes([]);
      setActiveExchange(null);
      setSetupStep('region');
    } catch (err) {
      setSetupError(err?.message || 'కొత్త ఐడీ తయారు చేయలేకపోయాము.');
    } finally {
      setIsSetupBusy(false);
    }
  }, []);

  const handleRegisterCustom = useCallback(async (customId) => {
    setSetupError(null);
    setReassignedFromId(null);
    setIsSetupBusy(true);
    try {
      const { farmer: created, reassignedFrom } = await registerFarmer({
        customId,
      });
      setSavedFarmerId(created.id);
      setFarmer(created);
      setReassignedFromId(reassignedFrom);
      setHistoryItems([]);
      setNotes([]);
      setActiveExchange(null);
      setSetupStep('region');
    } catch (err) {
      setSetupError(err?.message || 'ఐడీ నమోదు చేయలేకపోయాము.');
    } finally {
      setIsSetupBusy(false);
    }
  }, []);

  const handleLookupExisting = useCallback(async (existingId) => {
    setSetupError(null);
    setIsSetupBusy(true);
    try {
      const loaded = await fetchFarmerById(existingId.trim());
      setSavedFarmerId(loaded.id);
      setFarmer(loaded);
      setHistoryItems(Array.isArray(loaded.history) ? loaded.history : []);
      setNotes(Array.isArray(loaded.notes) ? loaded.notes : []);
      setActiveExchange(null);
      setSetupStep(loaded.slangId ? 'ready' : 'region');
    } catch (err) {
      setSetupError(err?.message || 'ఈ ఐడీతో ఖాతా కనిపించలేదు.');
    } finally {
      setIsSetupBusy(false);
    }
  }, []);

  const handleSelectRegion = useCallback(
    async ({ stateId, stateLabel, slangId, slangLabel }) => {
      if (!farmerRef.current?.id) return;
      setSetupError(null);
      setIsSetupBusy(true);
      try {
        const updated = await updateFarmerProfile(farmerRef.current.id, {
          stateId,
          stateLabel,
          slangId,
          slangLabel,
        });
        setFarmer(updated);
        setReassignedFromId(null);
        setSetupStep('ready');
      } catch (err) {
        setSetupError(err?.message || 'ప్రాంతం వివరాలు సేవ్ చేయలేకపోయాము.');
      } finally {
        setIsSetupBusy(false);
      }
    },
    []
  );

  const handleSwitchFarmer = useCallback(() => {
    stopListening();
    stopSpeaking();
    clearMicError();
    resetTranscript();
    setSavedFarmerId('');
    setFarmer(null);
    setActiveExchange(null);
    setHistoryItems([]);
    setNotes([]);
    setSetupError(null);
    setReassignedFromId(null);
    setSetupStep('id');
  }, [clearMicError, resetTranscript, stopListening, stopSpeaking]);

  const savedSourceIds = useMemo(() => {
    const ids = new Set();
    for (const note of notes) {
      if (note.sourceExchangeId) {
        ids.add(note.sourceExchangeId);
      }
    }
    return ids;
  }, [notes]);

  const handleFarmerMessage = useCallback(
    (farmerText) => {
      const cleaned = (farmerText || '').trim();
      if (!cleaned || isProcessingRef.current) return;

      const now = Date.now();
      if (
        lastSubmissionRef.current.text === cleaned &&
        now - lastSubmissionRef.current.at < 1500
      ) {
        return;
      }
      lastSubmissionRef.current = { text: cleaned, at: now };

      stopSpeaking();
      clearMicError();
      setActiveTab('speak');
      isProcessingRef.current = true;
      setIsProcessing(true);

      if (responseTimerRef.current) {
        clearTimeout(responseTimerRef.current);
      }

      const sessionSnapshot = sessionContextRef.current;
      const currentFarmer = farmerRef.current;
      const slangId = currentFarmer?.slangId || 'coastal';

      responseTimerRef.current = setTimeout(() => {
        const {
          intent,
          secondaryIntents,
          text: slangDisplayText,
          voiceText,
          cropLabel,
          links,
        } = getAgriculturalAdviceWithMeta(cleaned, sessionSnapshot, slangId);

        const exchange = {
          id: createId('qa'),
          intent,
          secondaryIntents,
          question: cleaned,
          answer: slangDisplayText,
          voiceText,
          cropLabel,
          slangId,
          slangLabel: currentFarmer?.slangLabel || '',
          links,
          createdAt: new Date().toISOString(),
        };

        sessionContextRef.current = [exchange, ...sessionContextRef.current];
        const nextHistory = [exchange, ...historyRef.current];
        setActiveExchange(exchange);
        setHistoryItems(nextHistory);
        isProcessingRef.current = false;
        setIsProcessing(false);
        syncToDatabase(currentFarmer?.id, { history: nextHistory });

        // Spoken voice stays clear standard Telugu as requested
        speak(exchange.id, exchange.voiceText, { autoTriggered: true });
      }, 350);
    },
    [clearMicError, speak, stopSpeaking, syncToDatabase]
  );

  const handleToggleMic = useCallback(() => {
    if (isListening) {
      stopListening();
      return;
    }
    stopSpeaking();
    startListening(draftText);
  }, [draftText, isListening, startListening, stopListening, stopSpeaking]);

  const handleRetryMic = useCallback(() => {
    stopSpeaking();
    retryListening();
  }, [retryListening, stopSpeaking]);

  const handleChangeDraft = useCallback(
    (nextText) => {
      if (isListening) {
        stopListening();
      }
      setDraftText(nextText);
    },
    [isListening, setDraftText, stopListening]
  );

  const handleClearDraft = useCallback(() => {
    stopSpeaking();
    clearMicError();
    resetTranscript();
  }, [clearMicError, resetTranscript, stopSpeaking]);

  const handleConfirmSendDraft = useCallback(() => {
    const trimmed = draftText.trim();
    if (!trimmed || isProcessingRef.current) return;
    stopListening();
    resetTranscript();
    handleFarmerMessage(trimmed);
  }, [draftText, handleFarmerMessage, resetTranscript, stopListening]);

  const handleNewConversation = useCallback(() => {
    if (responseTimerRef.current) {
      clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }
    stopListening();
    stopSpeaking();
    clearMicError();
    resetTranscript();
    sessionContextRef.current = [];
    isProcessingRef.current = false;
    setIsProcessing(false);
    setActiveExchange(null);
    setActiveTab('speak');
  }, [clearMicError, resetTranscript, stopListening, stopSpeaking]);

  const handleSaveExchangeToNotes = useCallback(
    (exchange) => {
      if (!exchange) return;
      setNotes((prev) => {
        if (prev.some((n) => n.sourceExchangeId === exchange.id)) {
          return prev;
        }
        const newNote = {
          id: createId('note'),
          sourceExchangeId: exchange.id,
          source: 'ai',
          cropLabel: exchange.cropLabel || 'పంట సలహా',
          question: exchange.question,
          text: exchange.answer,
          voiceText: exchange.voiceText || exchange.answer,
          createdAt: new Date().toISOString(),
        };
        const nextNotes = [newNote, ...prev];
        syncToDatabase(farmerRef.current?.id, { notes: nextNotes });
        return nextNotes;
      });
    },
    [syncToDatabase]
  );

  const handleAddPersonalNote = useCallback(
    ({ cropLabel, text, source }) => {
      const newNote = {
        id: createId('note'),
        source: source || 'farmer',
        cropLabel: cropLabel || 'ఇతర',
        text,
        voiceText: text,
        createdAt: new Date().toISOString(),
      };
      setNotes((prev) => {
        const nextNotes = [newNote, ...prev];
        syncToDatabase(farmerRef.current?.id, { notes: nextNotes });
        return nextNotes;
      });
    },
    [syncToDatabase]
  );

  const handleUpdateNote = useCallback(
    (noteId, nextText) => {
      setNotes((prev) => {
        const nextNotes = prev.map((note) =>
          note.id === noteId
            ? { ...note, text: nextText, voiceText: nextText }
            : note
        );
        syncToDatabase(farmerRef.current?.id, { notes: nextNotes });
        return nextNotes;
      });
    },
    [syncToDatabase]
  );

  const handleDeleteNote = useCallback(
    (noteId) => {
      if (speakingMessageId === `note-${noteId}`) {
        stopSpeaking();
      }
      setNotes((prev) => {
        const nextNotes = prev.filter((note) => note.id !== noteId);
        syncToDatabase(farmerRef.current?.id, { notes: nextNotes });
        return nextNotes;
      });
    },
    [speakingMessageId, stopSpeaking, syncToDatabase]
  );

  const handleClearHistory = useCallback(() => {
    stopSpeaking();
    setHistoryItems([]);
    syncToDatabase(farmerRef.current?.id, { history: [] });
  }, [stopSpeaking, syncToDatabase]);

  const handleContinueFromHistory = useCallback(
    (item) => {
      stopSpeaking();
      sessionContextRef.current = item ? [item] : [];
      setActiveExchange(item);
      setActiveTab('speak');
    },
    [stopSpeaking]
  );

  const handleTabChange = useCallback(
    (tabId) => {
      if (isListening) {
        stopListening();
      }
      setActiveTab(tabId);
    },
    [isListening, stopListening]
  );

  useEffect(() => {
    return () => {
      if (responseTimerRef.current) {
        clearTimeout(responseTimerRef.current);
      }
    };
  }, []);

  if (isBootstrapping) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[#F4F9F4] text-[#145E2F]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
          <Sprout className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="inline-flex items-center gap-2 text-base font-bold">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>రైతు మిత్ర లోడ్ అవుతోంది...</span>
        </div>
      </div>
    );
  }

  if (setupStep !== 'ready') {
    return (
      <FarmerSetupScreen
        farmer={farmer}
        step={setupStep}
        isBusy={isSetupBusy}
        error={setupError}
        reassignedFromId={reassignedFromId}
        onRegisterRandom={handleRegisterRandom}
        onRegisterCustom={handleRegisterCustom}
        onLookupExisting={handleLookupExisting}
        onSelectRegion={handleSelectRegion}
      />
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F4F9F4] text-[#13301E]">
      <Header
        farmerId={farmer?.id}
        slangLabel={farmer?.slangLabel}
        onChangeRegion={() => {
          stopListening();
          stopSpeaking();
          setSetupError(null);
          setSetupStep('region');
        }}
        onSwitchFarmer={handleSwitchFarmer}
        onNewConversation={handleNewConversation}
        showReset={Boolean(activeExchange)}
      />

      <ModeNavigation
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        historyCount={historyItems.length}
        notesCount={notes.length}
      />

      <main className="flex flex-1 flex-col">
        {activeTab === 'speak' && (
          <VoiceAssistantView
            activeExchange={activeExchange}
            slangLabel={farmer?.slangLabel}
            isListening={isListening}
            isProcessing={isProcessing}
            interimTranscript={interimTranscript}
            draftText={draftText}
            confidenceWarning={confidenceWarning}
            micError={micError}
            isSpeechSupported={isSpeechSupported}
            speakingMessageId={speakingMessageId}
            loadingMessageId={loadingMessageId}
            ttsNotice={ttsNotice}
            isSavedToNotes={Boolean(
              activeExchange && savedSourceIds.has(activeExchange.id)
            )}
            onToggleMic={handleToggleMic}
            onRetryMic={handleRetryMic}
            onChangeDraft={handleChangeDraft}
            onClearDraft={handleClearDraft}
            onConfirmSendDraft={handleConfirmSendDraft}
            onSendText={handleFarmerMessage}
            onToggleSpeak={speak}
            onReplaySpeak={(id, text) => speak(id, text, { forceReplay: true })}
            onStopSpeak={stopSpeaking}
            onSaveToNotes={handleSaveExchangeToNotes}
            onNewConversation={handleNewConversation}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            historyItems={historyItems}
            savedSourceIds={savedSourceIds}
            speakingMessageId={speakingMessageId}
            loadingMessageId={loadingMessageId}
            ttsNotice={ttsNotice}
            onToggleSpeak={speak}
            onReplaySpeak={(id, text) => speak(id, text, { forceReplay: true })}
            onStopSpeak={stopSpeaking}
            onSaveToNotes={handleSaveExchangeToNotes}
            onContinueTopic={handleContinueFromHistory}
            onClearHistory={handleClearHistory}
            onGoToSpeak={() => setActiveTab('speak')}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            notes={notes}
            speakingMessageId={speakingMessageId}
            loadingMessageId={loadingMessageId}
            ttsNotice={ttsNotice}
            onToggleSpeak={speak}
            onReplaySpeak={(id, text) => speak(id, text, { forceReplay: true })}
            onStopSpeak={stopSpeaking}
            onAddNote={handleAddPersonalNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>
    </div>
  );
}

export default App;

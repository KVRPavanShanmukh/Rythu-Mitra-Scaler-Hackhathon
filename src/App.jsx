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
import {
  formatConversationForNote,
  getSavedActiveConversationId,
  normalizeConversationRecord,
  setSavedActiveConversationId,
} from './utils/storage';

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
  const [activeConversationId, setActiveConversationId] = useState('');
  const [historyItems, setHistoryItems] = useState([]);
  const [notes, setNotes] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const responseTimerRef = useRef(null);
  const isProcessingRef = useRef(false);
  const lastSubmissionRef = useRef({ text: '', at: 0 });
  const activeConversationIdRef = useRef('');
  activeConversationIdRef.current = activeConversationId;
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

  const activeConversation = useMemo(() => {
    if (!activeConversationId) return null;
    const found = historyItems.find((item) => item.id === activeConversationId);
    return found ? normalizeConversationRecord(found) : null;
  }, [activeConversationId, historyItems]);

  // Restore saved 5-6 digit Farmer ID, conversations, notes, and active session on load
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

        const normalizedHistory = Array.isArray(loadedFarmer.history)
          ? loadedFarmer.history.map(normalizeConversationRecord).filter(Boolean)
          : [];

        setFarmer(loadedFarmer);
        setHistoryItems(normalizedHistory);
        setNotes(Array.isArray(loadedFarmer.notes) ? loadedFarmer.notes : []);

        const savedConvId = getSavedActiveConversationId(loadedFarmer.id);
        if (savedConvId && normalizedHistory.some((c) => c.id === savedConvId)) {
          setActiveConversationId(savedConvId);
        }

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
      // Keep UI responsive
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
      setActiveConversationId('');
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
      setActiveConversationId('');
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
      const normalizedHistory = Array.isArray(loaded.history)
        ? loaded.history.map(normalizeConversationRecord).filter(Boolean)
        : [];
      setSavedFarmerId(loaded.id);
      setFarmer(loaded);
      setHistoryItems(normalizedHistory);
      setNotes(Array.isArray(loaded.notes) ? loaded.notes : []);

      const savedConvId = getSavedActiveConversationId(loaded.id);
      setActiveConversationId(
        savedConvId && normalizedHistory.some((c) => c.id === savedConvId)
          ? savedConvId
          : ''
      );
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
    setActiveConversationId('');
    setHistoryItems([]);
    setNotes([]);
    setSetupError(null);
    setReassignedFromId(null);
    setSetupStep('id');
  }, [clearMicError, resetTranscript, stopListening, stopSpeaking]);

  const savedSourceIds = useMemo(() => {
    const ids = new Set();
    for (const note of notes) {
      if (note.sourceConversationId) {
        ids.add(note.sourceConversationId);
      }
      if (note.sourceExchangeId) {
        ids.add(note.sourceExchangeId);
      }
    }
    return ids;
  }, [notes]);

  const handleSaveConversationToNotes = useCallback(
    (conversationInput) => {
      const conv = normalizeConversationRecord(conversationInput);
      if (!conv) return;

      setNotes((prev) => {
        if (
          prev.some(
            (n) =>
              n.sourceConversationId === conv.id ||
              n.sourceExchangeId === conv.id
          )
        ) {
          return prev;
        }

        const firstTurn = conv.turns?.[0] || {};
        const noteText = formatConversationForNote(conv);
        const newNote = {
          id: createId('note'),
          sourceConversationId: conv.id,
          sourceExchangeId: conv.id,
          source: 'ai',
          cropLabel: conv.cropLabel || 'పంట సలహా',
          question: firstTurn.question || '',
          text: noteText,
          voiceText: conv.turns?.[conv.turns.length - 1]?.voiceText || noteText,
          createdAt: new Date().toISOString(),
        };
        const nextNotes = [newNote, ...prev];
        syncToDatabase(farmerRef.current?.id, { notes: nextNotes });
        return nextNotes;
      });
    },
    [syncToDatabase]
  );

  const handleFarmerMessage = useCallback(
    (farmerText) => {
      const cleaned = (farmerText || '').trim();
      if (!cleaned || isProcessingRef.current) return;

      const now = Date.now();
      if (
        lastSubmissionRef.current.text === cleaned &&
        now - lastSubmissionRef.current.at < 1000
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

      const currentFarmer = farmerRef.current;
      const slangId = currentFarmer?.slangId || 'coastal';
      const currentConvId = activeConversationIdRef.current;
      const existingRaw = currentConvId
        ? historyRef.current.find((item) => item.id === currentConvId)
        : null;
      const existingConv = existingRaw
        ? normalizeConversationRecord(existingRaw)
        : null;
      const priorTurns = existingConv?.turns || [];

      responseTimerRef.current = setTimeout(() => {
        const result = getAgriculturalAdviceWithMeta(cleaned, priorTurns, slangId);

        const newTurn = {
          id: createId('qa'),
          intent: result.intent,
          secondaryIntents: result.secondaryIntents,
          speakingStyle: result.speakingStyle,
          question: cleaned,
          answer: result.text,
          voiceText: result.voiceText,
          cropLabel: result.cropLabel,
          slangId,
          slangLabel: currentFarmer?.slangLabel || '',
          options: result.options || [],
          links: result.links || [],
          collectedSummary: result.collectedSummary || {},
          createdAt: new Date().toISOString(),
        };

        const nowIso = new Date().toISOString();
        const convId = existingConv?.id || createId('conv');
        const updatedConversation = {
          id: convId,
          intent: result.intent,
          cropLabel: result.cropLabel || existingConv?.cropLabel || 'పంట సలహా',
          slangLabel: currentFarmer?.slangLabel || existingConv?.slangLabel || '',
          collectedSummary: {
            ...(existingConv?.collectedSummary || {}),
            ...(result.collectedSummary || {}),
          },
          isConversationComplete: Boolean(result.isConversationComplete),
          createdAt: existingConv?.createdAt || nowIso,
          updatedAt: nowIso,
          turns: [...priorTurns, newTurn],
        };

        const remainingHistory = historyRef.current.filter(
          (item) => item.id !== convId
        );
        const nextHistory = [updatedConversation, ...remainingHistory];

        setActiveConversationId(convId);
        setSavedActiveConversationId(currentFarmer?.id, convId);
        setHistoryItems(nextHistory);
        isProcessingRef.current = false;
        setIsProcessing(false);
        syncToDatabase(currentFarmer?.id, { history: nextHistory });

        if (result.shouldSaveToNotes) {
          handleSaveConversationToNotes(updatedConversation);
        }

        // Start speaking immediately with the matched emotional speaking style
        speak(newTurn.id, newTurn.voiceText, {
          autoTriggered: true,
          style: result.speakingStyle,
          intent: result.intent,
          isConversationComplete: result.isConversationComplete,
        });
      }, 40);
    },
    [
      clearMicError,
      handleSaveConversationToNotes,
      speak,
      stopSpeaking,
      syncToDatabase,
    ]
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

  const handleSelectOption = useCallback(
    (optionText) => {
      if (!optionText || isProcessingRef.current) return;
      if (isListening) {
        stopListening();
      }
      resetTranscript();
      handleFarmerMessage(optionText);
    },
    [handleFarmerMessage, isListening, resetTranscript, stopListening]
  );

  const handleNewConversation = useCallback(() => {
    if (responseTimerRef.current) {
      clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }
    stopListening();
    stopSpeaking();
    clearMicError();
    resetTranscript();
    isProcessingRef.current = false;
    setIsProcessing(false);
    setActiveConversationId('');
    setSavedActiveConversationId(farmerRef.current?.id, '');
    setActiveTab('speak');
  }, [clearMicError, resetTranscript, stopListening, stopSpeaking]);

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
    setActiveConversationId('');
    setSavedActiveConversationId(farmerRef.current?.id, '');
    syncToDatabase(farmerRef.current?.id, { history: [] });
  }, [stopSpeaking, syncToDatabase]);

  const handleContinueFromHistory = useCallback(
    (conv) => {
      const normalized = normalizeConversationRecord(conv);
      if (!normalized) return;
      stopSpeaking();
      setActiveConversationId(normalized.id);
      setSavedActiveConversationId(farmerRef.current?.id, normalized.id);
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
        showReset={Boolean(activeConversation)}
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
            activeConversation={activeConversation}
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
              activeConversation && savedSourceIds.has(activeConversation.id)
            )}
            onToggleMic={handleToggleMic}
            onRetryMic={handleRetryMic}
            onChangeDraft={handleChangeDraft}
            onClearDraft={handleClearDraft}
            onConfirmSendDraft={handleConfirmSendDraft}
            onSendText={handleFarmerMessage}
            onSelectOption={handleSelectOption}
            onToggleSpeak={speak}
            onReplaySpeak={(id, text, opts) =>
              speak(id, text, { ...opts, forceReplay: true })
            }
            onStopSpeak={stopSpeaking}
            onSaveToNotes={handleSaveConversationToNotes}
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
            onReplaySpeak={(id, text, opts) =>
              speak(id, text, { ...opts, forceReplay: true })
            }
            onStopSpeak={stopSpeaking}
            onSaveToNotes={handleSaveConversationToNotes}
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
            onReplaySpeak={(id, text, opts) =>
              speak(id, text, { ...opts, forceReplay: true })
            }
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

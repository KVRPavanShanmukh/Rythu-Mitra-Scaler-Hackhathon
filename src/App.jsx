import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlaskConical, Loader2, Sprout } from 'lucide-react';
import { FarmerSetupScreen } from './components/FarmerSetupScreen';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { ModeNavigation } from './components/ModeNavigation';
import { NotesView } from './components/NotesView';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { VoiceTestingView } from './components/VoiceTestingView';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { getAgriculturalAdviceWithMeta } from './services/agriAssistant';
import {
  authenticateFarmer,
  fetchFarmerById,
  getSavedFarmerId,
  getSavedSessionToken,
  logoutFarmerSession,
  registerFarmer,
  setSavedFarmerId,
  updateFarmerProfile,
} from './services/farmerApi';
import {
  authenticateFarmerMongo,
  clearMongoSession,
  getMongoSession,
  getSecurityQuestionFromServer,
  logoutFarmerMongo,
  registerFarmerMongo,
  updateFarmerProfileMongo,
} from './services/farmerApiMongo';
import {
  getLanguageConfig,
  normalizeLanguageId,
} from './services/i18n/languageConfig';
import { requestApproximateLocationSuggestion } from './services/i18n/languageDetection';
import {
  loadLanguagePreferences,
  saveLanguagePreferences,
} from './services/i18n/languageManager';
import { getRegionMeta } from './services/i18n/regionalVocabulary';
import { getTranslations } from './services/i18n/translations';
import {
  formatConversationForNote,
  getSavedActiveConversationId,
  normalizeConversationRecord,
  setSavedActiveConversationId,
} from './utils/storage';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isVoiceTestUrl() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#/voice-test' ||
    new URLSearchParams(window.location.search).get('voice-test') === '1'
  );
}

export function App() {
  const initialLangPrefs = useMemo(() => loadLanguagePreferences(), []);

  const [showVoiceTest, setShowVoiceTest] = useState(isVoiceTestUrl);
  const [languageId, setLanguageId] = useState(initialLangPrefs.languageId);
  const [regionId, setRegionId] = useState(initialLangPrefs.regionId);
  const [locationPermission, setLocationPermission] = useState(
    initialLangPrefs.locationPermission
  );
  const [isLocating, setIsLocating] = useState(false);
  const [locationSuggestion, setLocationSuggestion] = useState(null);

  const [farmer, setFarmer] = useState(null);
  const [setupStep, setSetupStep] = useState('id'); // 'id' | 'region' | 'ready'
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isSetupBusy, setIsSetupBusy] = useState(false);
  const [setupError, setSetupError] = useState(null);
  const [reassignedFromId, setReassignedFromId] = useState(null);
  // null = unknown, true = configured, false = unavailable
  const [mongoAvailable, setMongoAvailable] = useState(null);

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
  const sessionTokenRef = useRef('');
  const languageIdRef = useRef(languageId);
  languageIdRef.current = languageId;
  const regionIdRef = useRef(regionId);
  regionIdRef.current = regionId;

  const t = useMemo(() => getTranslations(languageId), [languageId]);
  const activeRegionMeta = useMemo(
    () => getRegionMeta(languageId, regionId),
    [languageId, regionId]
  );

  // Sync document lang & title whenever language changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const cfg = getLanguageConfig(languageId);
      document.documentElement.lang = cfg.id;
      document.title = `${t.appName} — ${t.appTagline}`;
    }
  }, [languageId, t]);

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
  } = useSpeechRecognition({ languageId });

  const {
    speakingMessageId,
    loadingMessageId,
    ttsNotice,
    speak,
    stop: stopSpeaking,
  } = useTextToSpeech({ defaultLanguageId: languageId });

  const activeConversation = useMemo(() => {
    if (!activeConversationId) return null;
    const found = historyItems.find((item) => item.id === activeConversationId);
    return found ? normalizeConversationRecord(found) : null;
  }, [activeConversationId, historyItems]);

  const syncToDatabase = useCallback((farmerId, updates) => {
    if (!farmerId) return;
    if (getMongoSession()?.sessionToken) {
      updateFarmerProfileMongo(updates).catch(() => {});
    }
    updateFarmerProfile(farmerId, updates, {
      sessionToken: sessionTokenRef.current,
    }).catch(() => {
      // Keep UI responsive
    });
  }, []);

  // Restore active verified session across page reload without exposing unauthenticated accounts
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      // ── Try MongoDB session first ──────────────────────────────────────────
      const mongoSession = getMongoSession();
      if (mongoSession?.rythuId && mongoSession?.sessionToken) {
        try {
          const { farmer: loadedFarmer } = await (async () => {
            const token = mongoSession.sessionToken;
            const resp = await fetch('/api/farmer/profile', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!resp.ok) throw new Error('session expired');
            return resp.json();
          })();
          if (cancelled) return;
          setMongoAvailable(true);
          const normalizedHistory = Array.isArray(loadedFarmer.history)
            ? loadedFarmer.history.map(normalizeConversationRecord).filter(Boolean)
            : [];
          // Normalize MongoDB profile to match localStorage profile shape
          const normalizedFarmer = {
            ...loadedFarmer,
            id: loadedFarmer.rythuId,
            stateId: loadedFarmer.region?.stateId || '',
            stateLabel: loadedFarmer.region?.stateLabel || '',
            slangId: loadedFarmer.region?.slangId || '',
            slangLabel: loadedFarmer.region?.slangLabel || '',
          };
          setFarmer(normalizedFarmer);
          setHistoryItems(normalizedHistory);
          setNotes(Array.isArray(loadedFarmer.notes) ? loadedFarmer.notes : []);
          setSavedFarmerId(loadedFarmer.rythuId);
          if (normalizedFarmer.slangId) {
            setRegionId(
              getRegionMeta(languageIdRef.current, normalizedFarmer.slangId).regionId
            );
          }
          setSetupStep(normalizedFarmer.slangId ? 'ready' : 'region');
          if (!cancelled) setIsBootstrapping(false);
          return;
        } catch {
          // MongoDB session expired/unavailable — fall through to localStorage
          clearMongoSession();
        }
      }

      // ── Fall back to localStorage session ─────────────────────────────────
      const savedId = getSavedFarmerId();
      const savedToken = savedId ? getSavedSessionToken(savedId) : '';
      if (!savedId || !savedToken) {
        if (!cancelled) {
          setSetupStep('id');
          setIsBootstrapping(false);
        }
        return;
      }

      try {
        const loadedFarmer = await fetchFarmerById(savedId, {
          sessionToken: savedToken,
        });
        if (cancelled) return;
        sessionTokenRef.current = savedToken;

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

        if (loadedFarmer.slangId) {
          setRegionId(
            getRegionMeta(languageIdRef.current, loadedFarmer.slangId).regionId
          );
        }

        setSetupStep(loadedFarmer.slangId ? 'ready' : 'region');
      } catch {
        if (!cancelled) {
          sessionTokenRef.current = '';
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

  const handleSelectLanguage = useCallback(
    (nextLangRaw, preferredRegionId = null) => {
      const nextLang = normalizeLanguageId(nextLangRaw);
      stopSpeaking();
      const regionMeta = getRegionMeta(nextLang, preferredRegionId);

      const saved = saveLanguagePreferences({
        languageId: nextLang,
        regionId: regionMeta.regionId,
      });

      setLanguageId(saved.languageId);
      setRegionId(saved.regionId);
      setLocationSuggestion(null);
      setSetupError(null);

      // Update farmer's active region preference cleanly WITHOUT altering Farmer ID, history, or notes
      if (farmerRef.current?.id) {
        if (getMongoSession()?.sessionToken) {
          updateFarmerProfileMongo({
            languageId: saved.languageId,
            region: {
              stateId: regionMeta.stateId,
              stateLabel: regionMeta.stateLabel,
              slangId: regionMeta.regionId,
              slangLabel: regionMeta.shortLabel || regionMeta.label,
            },
          }).catch(() => {});
        }
        updateFarmerProfile(
          farmerRef.current.id,
          {
            languageId: saved.languageId,
            stateId: regionMeta.stateId,
            stateLabel: regionMeta.stateLabel,
            slangId: regionMeta.regionId,
            slangLabel: regionMeta.shortLabel || regionMeta.label,
          },
          { sessionToken: sessionTokenRef.current }
        )
          .then((updated) => setFarmer(updated))
          .catch(() => {});
      }
    },
    [stopSpeaking]
  );

  const handleRequestLocationSuggestion = useCallback(async () => {
    setIsLocating(true);
    try {
      const result = await requestApproximateLocationSuggestion();
      setLocationPermission(result.permission);
      saveLanguagePreferences({ locationPermission: result.permission });
      setLocationSuggestion(result.suggestion);
    } finally {
      setIsLocating(false);
    }
  }, []);

  const handleAcceptSuggestedLanguage = useCallback(
    (suggestedLangId, suggestedRegionId) => {
      handleSelectLanguage(suggestedLangId, suggestedRegionId);
    },
    [handleSelectLanguage]
  );

  const handleDismissSuggestion = useCallback(() => {
    setLocationSuggestion(null);
    saveLanguagePreferences({ suggestionDismissed: true });
  }, []);

  const mapSetupAuthError = useCallback(
    (err, fallbackMsg) => {
      if (err?.code === 'LOCKED_OUT') {
        return t.setup.errors.lockedOut(err.remainingSeconds || 120);
      }
      if (
        err?.code === 'MISSING_SECURITY_QUESTION' ||
        err?.code === 'INVALID_SECURITY_ANSWER'
      ) {
        return t.setup.errors.missingAnswer;
      }
      if (err?.code === 'AUTH_FAILED') {
        return t.setup.errors.verifyFailed;
      }
      if (err?.code === 'MONGODB_UNAVAILABLE') {
        return err?.message || 'Database authentication is unavailable. Please ensure MongoDB is configured.';
      }
      return err?.message || fallbackMsg;
    },
    [t]
  );

  const handleRegisterRandom = useCallback(
    async ({
      securityQuestion,
      securityQuestionId,
      securityQuestionKey,
      securityQuestionLanguage,
      securityAnswer,
    } = {}) => {
      setSetupError(null);
      setReassignedFromId(null);
      setIsSetupBusy(true);
      try {
        const { farmer: created, sessionToken, reassignedFrom } =
          await registerFarmerMongo({
            securityQuestion,
            securityQuestionKey: securityQuestionKey || securityQuestionId,
            securityQuestionLanguage:
              securityQuestionLanguage || languageIdRef.current,
            securityAnswer,
            languageId: languageIdRef.current,
          });
        setMongoAvailable(true);
        sessionTokenRef.current = sessionToken;
        const normalizedFarmer = {
          ...created,
          id: created.rythuId,
          stateId: created.region?.stateId || '',
          stateLabel: created.region?.stateLabel || '',
          slangId: created.region?.slangId || '',
          slangLabel: created.region?.slangLabel || '',
        };
        setSavedFarmerId(created.rythuId);
        setFarmer(normalizedFarmer);
        setReassignedFromId(reassignedFrom);
        setHistoryItems([]);
        setNotes([]);
        setActiveConversationId('');
        setSetupStep('region');
      } catch (err) {
        setSetupError(mapSetupAuthError(err, t.setup.errors.randomFailed));
      } finally {
        setIsSetupBusy(false);
      }
    },
    [mapSetupAuthError, t]
  );

  const handleRegisterCustom = useCallback(
    async ({
      customId,
      securityQuestion,
      securityQuestionId,
      securityQuestionKey,
      securityQuestionLanguage,
      securityAnswer,
    } = {}) => {
      setSetupError(null);
      setReassignedFromId(null);
      setIsSetupBusy(true);
      try {
        const { farmer: created, sessionToken, reassignedFrom } =
          await registerFarmerMongo({
            customId,
            securityQuestion,
            securityQuestionKey: securityQuestionKey || securityQuestionId,
            securityQuestionLanguage:
              securityQuestionLanguage || languageIdRef.current,
            securityAnswer,
            languageId: languageIdRef.current,
          });
        setMongoAvailable(true);
        sessionTokenRef.current = sessionToken;
        const normalizedFarmer = {
          ...created,
          id: created.rythuId,
          stateId: created.region?.stateId || '',
          stateLabel: created.region?.stateLabel || '',
          slangId: created.region?.slangId || '',
          slangLabel: created.region?.slangLabel || '',
        };
        setSavedFarmerId(created.rythuId);
        setFarmer(normalizedFarmer);
        setReassignedFromId(reassignedFrom);
        setHistoryItems([]);
        setNotes([]);
        setActiveConversationId('');
        setSetupStep('region');
      } catch (err) {
        setSetupError(mapSetupAuthError(err, t.setup.errors.registerFailed));
      } finally {
        setIsSetupBusy(false);
      }
    },
    [mapSetupAuthError, t]
  );

  const handleLookupExisting = useCallback(
    async ({ farmerId, securityQuestionId, securityAnswer, useMongo = false } = {}) => {
      setSetupError(null);
      setIsSetupBusy(true);
      try {
        if (useMongo) {
          // ── MongoDB path ──────────────────────────────────────────────────
          const { farmer: loaded } = await authenticateFarmerMongo({
            rythuId: (farmerId || '').trim(),
            securityAnswer,
          });
          setMongoAvailable(true);
          const normalizedFarmer = {
            ...loaded,
            id: loaded.rythuId,
            stateId: loaded.region?.stateId || '',
            stateLabel: loaded.region?.stateLabel || '',
            slangId: loaded.region?.slangId || '',
            slangLabel: loaded.region?.slangLabel || '',
          };
          const normalizedHistory = Array.isArray(loaded.history)
            ? loaded.history.map(normalizeConversationRecord).filter(Boolean)
            : [];
          setSavedFarmerId(loaded.rythuId);
          setFarmer(normalizedFarmer);
          setHistoryItems(normalizedHistory);
          setNotes(Array.isArray(loaded.notes) ? loaded.notes : []);
          if (normalizedFarmer.slangId) {
            setRegionId(
              getRegionMeta(languageIdRef.current, normalizedFarmer.slangId).regionId
            );
          }
          const savedConvId = getSavedActiveConversationId(loaded.rythuId);
          setActiveConversationId(
            savedConvId && normalizedHistory.some((c) => c.id === savedConvId)
              ? savedConvId
              : ''
          );
          setSetupStep(normalizedFarmer.slangId ? 'ready' : 'region');
        } else {
          // ── localStorage fallback path ────────────────────────────────────
          const { farmer: loaded, sessionToken } = await authenticateFarmer({
            farmerId: (farmerId || '').trim(),
            securityQuestionId,
            securityAnswer,
          });
          sessionTokenRef.current = sessionToken;
          const normalizedHistory = Array.isArray(loaded.history)
            ? loaded.history.map(normalizeConversationRecord).filter(Boolean)
            : [];
          setSavedFarmerId(loaded.id);
          setFarmer(loaded);
          setHistoryItems(normalizedHistory);
          setNotes(Array.isArray(loaded.notes) ? loaded.notes : []);
          if (loaded.slangId) {
            setRegionId(
              getRegionMeta(languageIdRef.current, loaded.slangId).regionId
            );
          }
          const savedConvId = getSavedActiveConversationId(loaded.id);
          setActiveConversationId(
            savedConvId && normalizedHistory.some((c) => c.id === savedConvId)
              ? savedConvId
              : ''
          );
          setSetupStep(loaded.slangId ? 'ready' : 'region');
        }
      } catch (err) {
        setSetupError(mapSetupAuthError(err, t.setup.errors.verifyFailed));
      } finally {
        setIsSetupBusy(false);
      }
    },
    [mapSetupAuthError, t]
  );

  /**
   * Step-1 of two-step login: fetch the security question from MongoDB server.
   * Returns the question object on success, null when MongoDB is unavailable,
   * and throws on genuine errors (bad ID format, etc.).
   */
  const handleLookupExistingStep1 = useCallback(async (rythuId) => {
    try {
      const result = await getSecurityQuestionFromServer(rythuId);
      setMongoAvailable(true);
      return result;
    } catch (err) {
      if (
        err.code === 'MONGODB_UNAVAILABLE' ||
        err.code === 'NETWORK_ERROR'
      ) {
        setMongoAvailable(false);
        throw new Error(
          err.message ||
            'Database authentication is unavailable. Please ensure MongoDB is configured.'
        );
      }
      if (err.code === 'NOT_FOUND') {
        throw new Error(
          err.message ||
            'Farmer ID not found. Please check your ID or register.'
        );
      }
      throw err;
    }
  }, []);

  const handleSelectRegion = useCallback(
    async ({ stateId, stateLabel, slangId, slangLabel }) => {
      if (!farmerRef.current?.id) return;
      setSetupError(null);
      setIsSetupBusy(true);
      try {
        const currentLang = languageIdRef.current;
        saveLanguagePreferences({
          languageId: currentLang,
          regionId: slangId,
        });
        setRegionId(slangId);

        let updated;
        if (getMongoSession()?.sessionToken) {
          const res = await updateFarmerProfileMongo({
            languageId: currentLang,
            region: {
              stateId,
              stateLabel,
              slangId,
              slangLabel,
            },
          });
          const loaded = res.farmer;
          updated = {
            ...loaded,
            id: loaded.rythuId,
            stateId: loaded.region?.stateId || stateId,
            stateLabel: loaded.region?.stateLabel || stateLabel,
            slangId: loaded.region?.slangId || slangId,
            slangLabel: loaded.region?.slangLabel || slangLabel,
          };
        } else {
          updated = await updateFarmerProfile(
            farmerRef.current.id,
            {
              languageId: currentLang,
              stateId,
              stateLabel,
              slangId,
              slangLabel,
            },
            { sessionToken: sessionTokenRef.current }
          );
        }
        setFarmer(updated);
        setReassignedFromId(null);
        setSetupStep('ready');
      } catch (err) {
        setSetupError(err?.message || t.setup.errors.saveRegionFailed);
      } finally {
        setIsSetupBusy(false);
      }
    },
    [t]
  );

  const handleSwitchFarmer = useCallback(() => {
    const activeId = farmerRef.current?.id;
    logoutFarmerMongo().catch(() => {});
    logoutFarmerSession(activeId).catch(() => {});
    sessionTokenRef.current = '';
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

      const convLang = conv.languageId || languageIdRef.current;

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
        const noteText = formatConversationForNote(conv, convLang);
        const newNote = {
          id: createId('note'),
          languageId: convLang,
          sourceConversationId: conv.id,
          sourceExchangeId: conv.id,
          source: 'ai',
          cropLabel:
            conv.cropLabel || getTranslations(convLang).assistantView.assistantLabel,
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
    (farmerText, messageMeta = {}) => {
      const cleaned = (farmerText || '').trim();
      if (!cleaned || isProcessingRef.current) return;
      const isExplicitCustom = messageMeta?.isCustomQuestion === true;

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
      const activeLang = languageIdRef.current;
      const activeRegion = regionIdRef.current;
      const regionMeta = getRegionMeta(activeLang, activeRegion);

      const currentConvId = activeConversationIdRef.current;
      const existingRaw = currentConvId
        ? historyRef.current.find((item) => item.id === currentConvId)
        : null;
      const existingConv = existingRaw
        ? normalizeConversationRecord(existingRaw)
        : null;
      const priorTurns = existingConv?.turns || [];

      responseTimerRef.current = setTimeout(() => {
        const convLang = existingConv?.languageId || activeLang;
        const result = getAgriculturalAdviceWithMeta(cleaned, priorTurns, {
          languageId: convLang,
          regionId: activeRegion,
          isCustomQuestion: isExplicitCustom,
        });

        const newTurn = {
          id: createId('qa'),
          languageId: convLang,
          regionId: regionMeta.regionId,
          intent: result.intent,
          secondaryIntents: result.secondaryIntents,
          speakingStyle: result.speakingStyle,
          isCustomQuestion: Boolean(result.isCustomQuestion || isExplicitCustom),
          question: cleaned,
          answer: result.text,
          voiceText: result.voiceText,
          cropLabel: result.cropLabel,
          slangId: regionMeta.regionId,
          slangLabel: regionMeta.shortLabel || regionMeta.label,
          options: result.options || [],
          links: result.links || [],
          collectedSummary: result.collectedSummary || {},
          createdAt: new Date().toISOString(),
        };

        const nowIso = new Date().toISOString();
        const convId = existingConv?.id || createId('conv');
        const updatedConversation = {
          id: convId,
          languageId: convLang,
          intent: result.intent,
          cropLabel:
            result.cropLabel ||
            existingConv?.cropLabel ||
            getTranslations(convLang).assistantView.assistantLabel,
          slangLabel:
            regionMeta.shortLabel ||
            regionMeta.label ||
            existingConv?.slangLabel ||
            '',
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

        speak(newTurn.id, newTurn.voiceText, {
          languageId: convLang,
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

  const handleConfirmSendDraft = useCallback(
    (draftMeta = {}) => {
      const trimmed = draftText.trim();
      if (!trimmed || isProcessingRef.current) return;
      stopListening();
      resetTranscript();
      handleFarmerMessage(trimmed, {
        isCustomQuestion: draftMeta?.isCustomQuestion === true,
      });
    },
    [draftText, handleFarmerMessage, resetTranscript, stopListening]
  );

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
    ({ languageId: noteLang, cropLabel, text, source }) => {
      const activeLang = noteLang || languageIdRef.current;
      const tags = getTranslations(activeLang).notes.cropTags;
      const newNote = {
        id: createId('note'),
        languageId: activeLang,
        source: source || 'farmer',
        cropLabel: cropLabel || tags[tags.length - 1],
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
    if (typeof window === 'undefined') return undefined;
    const onHashChange = () => setShowVoiceTest(isVoiceTestUrl());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (responseTimerRef.current) {
        clearTimeout(responseTimerRef.current);
      }
    };
  }, []);

  const openDevVoiceTest = useCallback(() => {
    if (!import.meta.env.DEV) return;
    stopListening();
    stopSpeaking();
    if (typeof window !== 'undefined') {
      window.location.hash = '#/voice-test';
    }
    setShowVoiceTest(true);
  }, [stopListening, stopSpeaking]);

  const closeDevVoiceTest = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#/voice-test') {
      window.location.hash = '';
    }
    setShowVoiceTest(false);
  }, []);

  const devVoiceTestPill = import.meta.env.DEV ? (
    <button
      type="button"
      onClick={openDevVoiceTest}
      className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#92400E] shadow-md transition hover:bg-[#FEF3C7]"
    >
      <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Voice Test (DEV)</span>
    </button>
  ) : null;

  if (showVoiceTest) {
    return <VoiceTestingView onBack={closeDevVoiceTest} />;
  }

  if (isBootstrapping) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[#F4F9F4] text-[#145E2F]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
          <Sprout className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="inline-flex items-center gap-2 text-base font-bold">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>{t.loading}</span>
        </div>
      </div>
    );
  }

  if (setupStep !== 'ready') {
    return (
      <>
        <FarmerSetupScreen
          languageId={languageId}
          farmer={farmer}
          step={setupStep}
          isBusy={isSetupBusy}
          error={setupError}
          reassignedFromId={reassignedFromId}
          onSelectLanguage={handleSelectLanguage}
          onRequestLocationSuggestion={handleRequestLocationSuggestion}
          isLocating={isLocating}
          locationSuggestion={locationSuggestion}
          locationPermission={locationPermission}
          onAcceptSuggestedLanguage={handleAcceptSuggestedLanguage}
          onDismissSuggestion={handleDismissSuggestion}
          onRegisterRandom={handleRegisterRandom}
          onRegisterCustom={handleRegisterCustom}
          onLookupExisting={handleLookupExisting}
          onLookupExistingStep1={handleLookupExistingStep1}
          onSelectRegion={handleSelectRegion}
        />
        {devVoiceTestPill}
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F4F9F4] text-[#13301E]">
      <Header
        languageId={languageId}
        farmerId={farmer?.id}
        regionLabel={activeRegionMeta.shortLabel || activeRegionMeta.label}
        onSelectLanguage={handleSelectLanguage}
        onRequestLocationSuggestion={handleRequestLocationSuggestion}
        isLocating={isLocating}
        locationSuggestion={locationSuggestion}
        locationPermission={locationPermission}
        onAcceptSuggestedLanguage={handleAcceptSuggestedLanguage}
        onDismissSuggestion={handleDismissSuggestion}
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
        languageId={languageId}
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        historyCount={historyItems.length}
        notesCount={notes.length}
      />

      <main className="flex flex-1 flex-col">
        {activeTab === 'speak' && (
          <VoiceAssistantView
            languageId={languageId}
            activeConversation={activeConversation}
            regionLabel={activeRegionMeta.shortLabel || activeRegionMeta.label}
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
            languageId={languageId}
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
            languageId={languageId}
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
      {devVoiceTestPill}
    </div>
  );
}

export default App;

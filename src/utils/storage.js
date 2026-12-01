import { getLanguageConfig, normalizeLanguageId } from '../services/i18n/languageConfig.js';
import { getTranslations } from '../services/i18n/translations.js';

const HISTORY_STORAGE_KEY = 'rythu_mitra_history_v1';
const NOTES_STORAGE_KEY = 'rythu_mitra_notes_v1';
const REVIEWS_STORAGE_KEY = 'rythu_mitra_reviews_v1';

export function getSavedActiveConversationId(farmerId) {
  if (!farmerId) return '';
  try {
    return localStorage.getItem(`rythu_mitra_active_conv_${farmerId}`) || '';
  } catch {
    return '';
  }
}

export function setSavedActiveConversationId(farmerId, conversationId) {
  if (!farmerId) return;
  try {
    if (conversationId) {
      localStorage.setItem(`rythu_mitra_active_conv_${farmerId}`, conversationId);
    } else {
      localStorage.removeItem(`rythu_mitra_active_conv_${farmerId}`);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Normalizes both legacy Telugu single-exchange records and multilingual multi-turn
 * records while preserving the conversation's original `languageId`.
 */
export function normalizeConversationRecord(item) {
  if (!item || typeof item !== 'object') return null;

  // Legacy conversations written before multilingual upgrade have Telugu answers without explicit languageId
  const inferredLang = item.languageId
    ? normalizeLanguageId(item.languageId)
    : /[\u0C00-\u0C7F]/.test(
          `${item.cropLabel || ''} ${item.turns?.[0]?.answer || item.answer || ''}`
        )
      ? 'te'
      : 'en';

  if (Array.isArray(item.turns) && item.turns.length > 0) {
    return {
      ...item,
      languageId: inferredLang,
    };
  }

  return {
    id: item.id || `conv-${Date.now()}`,
    languageId: inferredLang,
    intent: item.intent || 'GENERAL_AGRICULTURE',
    cropLabel: item.cropLabel || getTranslations(inferredLang).assistantView.assistantLabel,
    slangLabel: item.slangLabel || '',
    collectedSummary: item.collectedSummary || {},
    isConversationComplete: Boolean(item.isConversationComplete),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
    turns: [{ ...item, languageId: inferredLang }],
  };
}

export function getIntentLabel(intent, languageId = 'en') {
  const t = getTranslations(languageId);
  return t.history.intents[intent] || t.history.intents.GENERAL_AGRICULTURE;
}

export function getIntentTeluguLabel(intent) {
  return getIntentLabel(intent, 'te');
}

const NOTE_LABELS = {
  en: {
    time: 'Date / Time',
    topic: 'Topic',
    summary: 'Collected Details',
    crop: 'Crop',
    location: 'Location',
    acres: 'Acreage',
    extent: 'Damage Extent',
    timing: 'When Happened',
    insurance: 'Crop Insurance',
    symptom: 'Symptom',
    transcript: 'Conversation',
    you: 'You',
    assistant: 'Rythu Mitra',
  },
  te: {
    time: 'తేదీ / సమయం',
    topic: 'అంశం',
    summary: 'సేకరించిన వివరాలు',
    crop: 'పంట',
    location: 'ప్రాంతం',
    acres: 'విస్తీర్ణం',
    extent: 'నష్టం స్థాయి',
    timing: 'నష్టం జరిగిన సమయం',
    insurance: 'పంట బీమా',
    symptom: 'లక్షణం',
    transcript: 'పూర్తి సంభాషణ',
    you: 'మీరు',
    assistant: 'రైతు మిత్ర',
  },
  ta: {
    time: 'தேதி / நேரம்',
    topic: 'தலைப்பு',
    summary: 'சேகரிக்கப்பட்ட விவரங்கள்',
    crop: 'பயிர்',
    location: 'பகுதி',
    acres: 'பரப்பளவு',
    extent: 'சேத அளவு',
    timing: 'நடந்த நேரம்',
    insurance: 'பயிர் காப்பீடு',
    symptom: 'அறிகுறி',
    transcript: 'முழு உரையாடல்',
    you: 'நீங்கள்',
    assistant: 'ரைது மித்ரா',
  },
  kn: {
    time: 'ದಿನಾಂಕ / ಸಮಯ',
    topic: 'ವಿಷಯ',
    summary: 'ಸಂಗ್ರಹಿಸಿದ ವಿವರಗಳು',
    crop: 'ಬೆಳೆ',
    location: 'ಪ್ರದೇಶ',
    acres: 'ವಿಸ್ತೀರ್ಣ',
    extent: 'ಹಾನಿ ಪ್ರಮಾಣ',
    timing: 'ಸಂಭವಿಸಿದ ಸಮಯ',
    insurance: 'ಬೆಳೆ ವಿಮೆ',
    symptom: 'ಲಕ್ಷಣ',
    transcript: 'ಸಂಪೂರ್ಣ ಸಂಭಾಷಣೆ',
    you: 'ನೀವು',
    assistant: 'ರೈತ ಮಿತ್ರ',
  },
  ml: {
    time: 'തീയതി / സമയം',
    topic: 'വിഷയം',
    summary: 'ശേഖരിച്ച വിവരങ്ങൾ',
    crop: 'വിള',
    location: 'പ്രദേശം',
    acres: 'വിസ്തീർണ്ണം',
    extent: 'നാശനഷ്ട അളവ്',
    timing: 'സംഭവിച്ച സമയം',
    insurance: 'വിള ഇൻഷുറൻസ്',
    symptom: 'ലക്ഷണം',
    transcript: 'പൂർണ്ണ സംഭാഷണം',
    you: 'നിങ്ങൾ',
    assistant: 'റൈതു മിത്ര',
  },
};

export function formatConversationForNote(conversation, fallbackLanguageId = 'en') {
  const normalized = normalizeConversationRecord(conversation);
  if (!normalized) return '';

  const lang = normalized.languageId || normalizeLanguageId(fallbackLanguageId);
  const L = NOTE_LABELS[lang] || NOTE_LABELS.en;
  const turns = normalized.turns || [];
  const latestTurn = turns[turns.length - 1] || {};
  const summary = normalized.collectedSummary || latestTurn.collectedSummary || {};

  const headerLines = [
    `${L.time}: ${formatLocalizedTimestamp(normalized.updatedAt || normalized.createdAt, lang)}`,
    `${L.topic}: ${getIntentLabel(normalized.intent, lang)}`,
  ];

  const detailLines = [];
  if (summary.crop) detailLines.push(`${L.crop}: ${summary.crop}`);
  if (summary.location) detailLines.push(`${L.location}: ${summary.location}`);
  if (summary.acres) detailLines.push(`${L.acres}: ${summary.acres}`);
  if (summary.damageExtent) detailLines.push(`${L.extent}: ${summary.damageExtent}`);
  if (summary.damageDate) detailLines.push(`${L.timing}: ${summary.damageDate}`);
  if (summary.insurance) detailLines.push(`${L.insurance}: ${summary.insurance}`);
  if (summary.symptom) detailLines.push(`${L.symptom}: ${summary.symptom}`);

  const transcriptLines = turns.map(
    (t, idx) => `${idx + 1}. ${L.you}: ${t.question}\n${L.assistant}: ${t.answer}`
  );

  const sections = [headerLines.join('\n')];
  if (detailLines.length > 0) {
    sections.push(`${L.summary}:\n${detailLines.join('\n')}`);
  }
  sections.push(`${L.transcript}:\n${transcriptLines.join('\n\n')}`);

  return sections.join('\n\n');
}

export function formatLocalizedTimestamp(isoString, languageId = 'en') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const langCfg = getLanguageConfig(languageId);
  const t = getTranslations(langCfg.id);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timePart = date.toLocaleTimeString(langCfg.locale, {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) return `${t.history.today}, ${timePart}`;
  if (isYesterday) return `${t.history.yesterday}, ${timePart}`;

  const datePart = date.toLocaleDateString(langCfg.locale, {
    day: 'numeric',
    month: 'short',
  });
  return `${datePart}, ${timePart}`;
}

export function formatTeluguTimestamp(isoString) {
  return formatLocalizedTimestamp(isoString, 'te');
}

export function loadReviews() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReview(reviewInput) {
  if (!reviewInput || typeof reviewInput !== 'object') return null;

  const ratingNum = Number(reviewInput.rating);
  if (!Number.isFinite(ratingNum) || Math.round(ratingNum) < 1) {
    return null;
  }
  const clampedRating = Math.min(5, Math.max(1, Math.round(ratingNum)));

  const cleanFeatureFeedback = {};
  if (
    reviewInput.featureFeedback &&
    typeof reviewInput.featureFeedback === 'object'
  ) {
    for (const [key, value] of Object.entries(reviewInput.featureFeedback)) {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      if (trimmed) {
        cleanFeatureFeedback[key] = trimmed;
      }
    }
  }

  const record = {
    id:
      reviewInput.id ||
      `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    farmerId:
      typeof reviewInput.farmerId === 'string'
        ? reviewInput.farmerId.trim()
        : '',
    languageId: normalizeLanguageId(reviewInput.languageId || 'en'),
    screenContext:
      typeof reviewInput.screenContext === 'string'
        ? reviewInput.screenContext
        : 'app',
    featureFeedback: cleanFeatureFeedback,
    rating: clampedRating,
    improvements:
      typeof reviewInput.improvements === 'string'
        ? reviewInput.improvements.trim()
        : '',
    suggestions:
      typeof reviewInput.suggestions === 'string'
        ? reviewInput.suggestions.trim()
        : '',
    createdAt: reviewInput.createdAt || new Date().toISOString(),
  };

  try {
    if (typeof localStorage !== 'undefined') {
      const existing = loadReviews();
      const next = [record, ...existing].slice(0, 100);
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }

  return record;
}

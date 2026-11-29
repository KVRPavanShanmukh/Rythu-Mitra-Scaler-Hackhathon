const HISTORY_STORAGE_KEY = 'rythu_mitra_history_v1';
const NOTES_STORAGE_KEY = 'rythu_mitra_notes_v1';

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
 * Normalizes both legacy single-exchange records and multi-turn conversation
 * records into a uniform `{ id, intent, cropLabel, turns, collectedSummary, ... }` shape.
 */
export function normalizeConversationRecord(item) {
  if (!item || typeof item !== 'object') return null;

  if (Array.isArray(item.turns) && item.turns.length > 0) {
    return item;
  }

  return {
    id: item.id || `conv-${Date.now()}`,
    intent: item.intent || 'GENERAL_AGRICULTURE',
    cropLabel: item.cropLabel || 'పంట సలహా',
    slangLabel: item.slangLabel || '',
    collectedSummary: item.collectedSummary || {},
    isConversationComplete: Boolean(item.isConversationComplete),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
    turns: [item],
  };
}

export function getIntentTeluguLabel(intent) {
  switch (intent) {
    case 'CROP_LOSS_COMPENSATION':
      return 'పంట నష్టపరిహారం / సహాయం';
    case 'GOVERNMENT_SCHEMES':
      return 'ప్రభుత్వ పథకాలు / సబ్సిడీ';
    case 'CROP_DISEASE':
      return 'పంట సమస్య / సస్యరక్షణ';
    default:
      return 'సాధారణ వ్యవసాయ సలహా';
  }
}

export function formatConversationForNote(conversation) {
  const normalized = normalizeConversationRecord(conversation);
  if (!normalized) return '';

  const turns = normalized.turns || [];
  const latestTurn = turns[turns.length - 1] || {};
  const summary = normalized.collectedSummary || latestTurn.collectedSummary || {};

  const headerLines = [
    `తేదీ / సమయం: ${formatTeluguTimestamp(normalized.updatedAt || normalized.createdAt)}`,
    `అంశం: ${getIntentTeluguLabel(normalized.intent)}`,
  ];

  const detailLines = [];
  if (summary.crop) detailLines.push(`పంట: ${summary.crop}`);
  if (summary.location) detailLines.push(`ప్రాంతం: ${summary.location}`);
  if (summary.acres) detailLines.push(`విస్తీర్ణం: ${summary.acres}`);
  if (summary.damageExtent) detailLines.push(`నష్టం స్థాయి: ${summary.damageExtent}`);
  if (summary.damageDate) detailLines.push(`నష్టం జరిగిన సమయం: ${summary.damageDate}`);
  if (summary.insurance) detailLines.push(`పంట బీమా: ${summary.insurance}`);
  if (summary.symptom) detailLines.push(`లక్షణం: ${summary.symptom}`);

  const transcriptLines = turns.map(
    (t, idx) =>
      `${idx + 1}. మీరు: ${t.question}\nరైతు మిత్ర: ${t.answer}`
  );

  const sections = [headerLines.join('\n')];
  if (detailLines.length > 0) {
    sections.push(`సేకరించిన వివరాలు:\n${detailLines.join('\n')}`);
  }
  sections.push(`పూర్తి సంభాషణ:\n${transcriptLines.join('\n\n')}`);

  return sections.join('\n\n');
}

export function formatTeluguTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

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

  const timePart = date.toLocaleTimeString('te-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) return `ఈ రోజు, ${timePart}`;
  if (isYesterday) return `నిన్న, ${timePart}`;

  const datePart = date.toLocaleDateString('te-IN', {
    day: 'numeric',
    month: 'short',
  });
  return `${datePart}, ${timePart}`;
}

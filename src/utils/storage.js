const HISTORY_STORAGE_KEY = 'rythu_mitra_history_v1';
const NOTES_STORAGE_KEY = 'rythu_mitra_notes_v1';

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

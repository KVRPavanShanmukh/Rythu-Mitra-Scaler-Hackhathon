import { prepareTeluguSpeechText } from '../../utils/teluguSpeech.js';
import { resolveSegmentProsody, SPEECH_STYLES } from './speechStyle.js';

/**
 * Strips URLs and verbose screen-only artifacts so spoken output stays
 * conversational, clean, and concise.
 */
export function sanitizeForSpokenTelugu(rawText) {
  if (!rawText) return '';

  const withoutUrls = rawText
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bwww\.\S+/gi, '')
    .replace(/\((?:apagrisnet|pmfby|te\.vikaspedia|angrau)[^)]*\)/gi, '');

  return withoutUrls.replace(/[ \t]{2,}/g, ' ').trim();
}

/**
 * Breaks a conversational Telugu response into natural sentence-level segments,
 * keeping question marks intact for rising intonation and adding natural pauses.
 */
export function buildSpeechSegments(
  rawText,
  baseStyle = SPEECH_STYLES.FRIENDLY,
  maxSegmentLength = 135
) {
  const cleaned = sanitizeForSpokenTelugu(rawText);
  if (!cleaned) return [];

  const lines = cleaned
    .split(/\n+/)
    .map((line) => prepareTeluguSpeechText(line))
    .map((line) => line.trim())
    .filter(Boolean);

  const rawSentences = [];

  for (const line of lines) {
    // Split sentences while preserving trailing `?` or `!` for prosody detection
    const parts = line.match(/[^।.?!]+(?:[।.?!]+|$)/g) || [line];
    for (const part of parts) {
      const trimmed = part.replace(/^\s*[.,]+\s*/, '').trim();
      if (!trimmed) continue;

      if (trimmed.length <= maxSegmentLength) {
        rawSentences.push(trimmed);
        continue;
      }

      // Split overly long sentences at comma boundaries cleanly
      const subParts = trimmed.split(/,\s*/);
      let buffer = '';
      for (let i = 0; i < subParts.length; i += 1) {
        const piece = subParts[i].trim();
        if (!piece) continue;
        const candidate = buffer ? `${buffer}, ${piece}` : piece;
        if (candidate.length <= maxSegmentLength) {
          buffer = candidate;
        } else {
          if (buffer) rawSentences.push(buffer);
          buffer = piece;
        }
      }
      if (buffer) rawSentences.push(buffer);
    }
  }

  return rawSentences.map((sentence, idx) => {
    const isLast = idx === rawSentences.length - 1;
    const prosody = resolveSegmentProsody(baseStyle, sentence, isLast);
    return {
      index: idx,
      text: sentence,
      ...prosody,
    };
  });
}

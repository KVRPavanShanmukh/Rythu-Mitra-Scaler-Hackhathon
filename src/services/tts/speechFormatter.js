/**
 * Multilingual Speech Text Preparation & Sentence Segmentation.
 *
 * Strips URLs and verbose screen-only labels so spoken audio stays concise,
 * friendly, and natural across English, Telugu, Tamil, Kannada, and Malayalam.
 */

import { normalizeLanguageId } from '../i18n/languageConfig.js';
import { prepareTeluguSpeechText } from '../../utils/teluguSpeech.js';
import { resolveSegmentProsody, SPEECH_STYLES } from './speechStyle.js';

export function prepareSpeechText(rawText, languageId = 'en') {
  if (!rawText) return '';
  const lang = normalizeLanguageId(languageId);

  if (lang === 'te') {
    return prepareTeluguSpeechText(rawText);
  }

  let cleaned = String(rawText)
    .replace(/\*\*|__|`|#+/g, ' ')
    .replace(/[•▪►]/g, ', ')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/\bRSK\b/g, 'Rythu Seva Kendra')
    .replace(/\bVRO\b/g, 'Village Revenue Officer')
    .replace(/\bMAO\b/g, 'Mandal Agricultural Officer')
    .replace(/\be-Crop\b/gi, 'e Crop');

  if (lang === 'en') {
    cleaned = cleaned.replace(/\s*\/\s*/g, ' or ');
  } else {
    cleaned = cleaned.replace(/\s*\/\s*/g, ', ');
  }

  return cleaned
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function sanitizeForSpokenOutput(rawText) {
  if (!rawText) return '';

  const withoutUrls = String(rawText)
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bwww\.\S+/gi, '')
    .replace(
      /\((?:apagrisnet|pmfby|te\.vikaspedia|vikaspedia|angrau|tnagrisnet|raitamitra|keralaagriculture)[^)]*\)/gi,
      ''
    );

  return withoutUrls.replace(/[ \t]{2,}/g, ' ').trim();
}

// Keep legacy export name so existing tests/callers keep working seamlessly
export const sanitizeForSpokenTelugu = sanitizeForSpokenOutput;

export function buildSpeechSegments(
  rawText,
  baseStyle = SPEECH_STYLES.FRIENDLY,
  languageId = 'en',
  maxSegmentLength = 140
) {
  const lang = normalizeLanguageId(languageId);
  const cleaned = sanitizeForSpokenOutput(rawText);
  if (!cleaned) return [];

  const lines = cleaned
    .split(/\n+/)
    .map((line) => prepareSpeechText(line, lang))
    .map((line) => line.trim())
    .filter(Boolean);

  const rawSentences = [];

  for (const line of lines) {
    const parts = line.match(/[^।.?!]+(?:[।.?!]+|$)/g) || [line];
    for (const part of parts) {
      const trimmed = part.replace(/^\s*[.,]+\s*/, '').trim();
      if (!trimmed) continue;

      if (trimmed.length <= maxSegmentLength) {
        rawSentences.push(trimmed);
        continue;
      }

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
      languageId: lang,
      text: sentence,
      ...prosody,
    };
  });
}

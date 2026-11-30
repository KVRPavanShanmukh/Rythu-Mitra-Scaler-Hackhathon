/**
 * Multilingual Conversational Speech Text Preparation & Cohesive Segmentation.
 *
 * Goals:
 * - Separate concise spoken dialogue from longer screen text.
 * - Strip URLs, internal IDs, markdown, and raw JSON artifacts cleanly.
 * - Apply strictly language-specific agricultural pronunciation dictionaries (`en`, `te`, `ta`, `kn`, `ml`).
 * - Shape natural conversational cadence and clause pauses without emitting broken SSML.
 * - Keep spoken output cohesive inside a single request (`maxSegmentLength = 480`) and lock
 *   immutable voice identity + prosody across all segments of the turn.
 */

import { normalizeLanguageId } from '../i18n/languageConfig.js';
import { prepareTeluguSpeechText } from '../../utils/teluguSpeech.js';
import { applyLanguagePronunciation } from './agriculturalPronunciation.js';
import { resolveSegmentProsody, SPEECH_STYLES } from './speechStyle.js';
import { lockVoiceConfiguration } from './voiceRegistry.js';

function shapeConversationalRhythm(text, lang) {
  let shaped = text;

  if (lang === 'en') {
    shaped = shaped
      .replace(/^(Hello|Hi|Welcome|Okay|Alright|First|Note|Please remember)(?!,)\s+/i, '$1, ')
      .replace(/(Hello farmer|Welcome to Rythu Mitra)(?![,.!?])\s+/gi, '$1, ');
  } else if (lang === 'ta') {
    shaped = shaped.replace(/(வணக்கம் விவசாயி|சரி|முதலில்|கவனம்)(?!,)\s+/g, '$1, ');
  } else if (lang === 'kn') {
    shaped = shaped.replace(/(ನಮಸ್ಕಾರ ರೈತರೇ|ಸರಿ|ಮೊದಲು|ಎಚ್ಚರ)(?!,)\s+/g, '$1, ');
  } else if (lang === 'ml') {
    shaped = shaped.replace(/(നമസ്കാരം കർഷകനേ|ശരി|ആദ്യം|ശ്രദ്ധിക്കുക)(?!,)\s+/g, '$1, ');
  }

  return shaped
    .replace(/[()]/g, ', ')
    .replace(/[:;]/g, ', ')
    .replace(/—|–/g, ', ')
    .replace(/([.?!।])\s*\n+/g, '$1 ')
    .replace(/\n+/g, '. ')
    .replace(/([?!।])\.+/g, '$1')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,{2,}/g, ',')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function prepareSpeechText(rawText, languageId = 'en') {
  if (!rawText) return '';
  const lang = normalizeLanguageId(languageId);

  if (lang === 'te') {
    return prepareTeluguSpeechText(rawText);
  }

  let cleaned = String(rawText)
    .replace(/\*\*|__|`|#+/g, ' ')
    .replace(/[•▪►]/g, ', ')
    .replace(/^\s*\d+\.\s*/gm, '');

  cleaned = applyLanguagePronunciation(cleaned, lang);
  return shapeConversationalRhythm(cleaned, lang);
}

/**
 * Strips URLs, portal domain parentheticals, internal turn/conversation IDs, markdown blocks,
 * and raw UI prompts so only clean conversational facts and warnings remain for speech.
 */
export function sanitizeForSpokenOutput(rawText) {
  if (!rawText) return '';

  const withoutUrlsOrArtifacts = String(rawText)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bwww\.\S+/gi, '')
    .replace(/\b(?:conv|qa|note|req)_[a-zA-Z0-9_-]+\b/g, '')
    .replace(
      /\((?:apagrisnet|pmfby|te\.vikaspedia|ta\.vikaspedia|kn\.vikaspedia|ml\.vikaspedia|vikaspedia|angrau|tnagrisnet|raitamitra|keralaagriculture|agritech\.tnau|kau\.in|agriwelfare|icar)[^)]*\)/gi,
      ''
    );

  return withoutUrlsOrArtifacts.replace(/[ \t]{2,}/g, ' ').trim();
}

export const sanitizeForSpokenTelugu = sanitizeForSpokenOutput;

/**
 * Builds clean conversational text segments for synthesis (one cohesive block when <= 480 chars).
 */
export function buildSpeechSegments(
  rawText,
  baseStyle = SPEECH_STYLES.FRIENDLY,
  languageId = 'en',
  maxSegmentLength = 480,
  providerKey = 'existing'
) {
  const locked = lockVoiceConfiguration(languageId, providerKey);
  const cleaned = sanitizeForSpokenOutput(rawText);
  if (!cleaned) return [];

  const prepared = prepareSpeechText(cleaned, locked.languageId);
  if (!prepared) return [];

  const chunks = [];
  if (prepared.length <= maxSegmentLength) {
    chunks.push(prepared);
  } else {
    const sentences = prepared.match(/[^।.?!]+(?:[।.?!]+|$)/g) || [prepared];
    let buffer = '';
    for (const rawSentence of sentences) {
      const sentence = rawSentence.replace(/^\s*[.,]+\s*/, '').trim();
      if (!sentence) continue;
      const candidate = buffer ? `${buffer} ${sentence}` : sentence;
      if (candidate.length <= maxSegmentLength) {
        buffer = candidate;
      } else {
        if (buffer) chunks.push(buffer);
        buffer = sentence;
      }
    }
    if (buffer) chunks.push(buffer);
  }

  return chunks.map((text, idx) => {
    const isLast = idx === chunks.length - 1;
    const prosody = resolveSegmentProsody(baseStyle, text, isLast);
    return {
      index: idx,
      languageId: locked.languageId,
      locale: locked.locale,
      voiceId: locked.voiceName,
      gender: locked.gender,
      text,
      ...prosody,
    };
  });
}

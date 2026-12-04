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
 * Masks sensitive personal PII (Aadhaar, PAN, emails, personal mobile numbers, bank account numbers)
 * before speech text is sent to external TTS services or stored in cache keys, while preserving
 * official agricultural/toll-free helplines such as 1800-180-1551 and 14447.
 */
export function maskPiiForExternalSpeech(rawText) {
  if (!rawText) return '';

  // 1. Temporarily protect official toll-free helplines (e.g. 1800-180-1551, 1800 180 1551, 18001801551)
  const protectedHelplines = [];
  let text = String(rawText).replace(
    /\b1800(?:[\s-]?\d{3,4}){2}\b/g,
    (match) => {
      const token = `__RM_HELPLINE_${protectedHelplines.length}__`;
      protectedHelplines.push(match);
      return token;
    }
  );

  // 2. Emails, PAN (upper or lowercase), and +91 Indian phone numbers
  text = text
    .replace(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, 'email address')
    .replace(/\b[a-zA-Z]{5}\d{4}[a-zA-Z]\b/g, 'personal ID')
    .replace(/(?<!\d)\+91[\s-]?[6-9]\d{4}[\s-]?\d{5}(?![\d-])/g, 'phone number');

  // 3. Separated bank account numbers (9-18 digits across groups) & 12-digit 4-4-4 Aadhaar
  text = text
    .replace(/(?<!\d)\d{2,6}(?:[\s-]\d{2,6}){2,5}(?!\d)/g, (match) => {
      const digits = match.replace(/\D/g, '');
      if (/^\d{4}[\s-]\d{4}[\s-]\d{4}$/.test(match)) {
        return 'identification number';
      }
      if (digits.length >= 9 && digits.length <= 18) {
        return 'account number';
      }
      return match;
    })
    .replace(/(?<!\d)\d{13,18}(?!\d)/g, 'account number');

  // 4. Contiguous/remaining Aadhaar (12 digits) & 11-digit contiguous account numbers
  text = text
    .replace(/(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?![\d-])/g, 'identification number')
    .replace(/(?<!\d)\d{11}(?!\d)/g, 'account number');

  // 5. Remaining 10-digit Indian phone numbers (with optional 91 prefix or 5-5 separator)
  text = text.replace(/(?<!\d)(?:91[\s-])?[6-9]\d{4}[\s-]?\d{5}(?![\d-])/g, 'phone number');

  // 6. Restore protected official helplines
  for (let i = 0; i < protectedHelplines.length; i += 1) {
    text = text.replace(`__RM_HELPLINE_${i}__`, protectedHelplines[i]);
  }

  return text;
}

/**
 * Strips URLs, portal domain parentheticals, internal turn/conversation IDs, markdown blocks,
 * and raw UI prompts so only clean conversational facts and warnings remain for speech.
 */
export function sanitizeForSpokenOutput(rawText) {
  if (!rawText) return '';

  const withoutUrlsOrArtifacts = maskPiiForExternalSpeech(String(rawText))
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

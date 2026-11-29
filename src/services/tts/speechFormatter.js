/**
 * Multilingual Speech Text Preparation & Cohesive Response Segmentation.
 *
 * Improvements over earlier per-sentence chunking:
 * 1. Language-specific acronym expansions (`RSK`, `e-Crop`, `VRO`, `PMFBY`, `RTC`) stay
 *    strictly in the active language's native script rather than injecting English words into
 *    Tamil/Kannada/Malayalam speech.
 * 2. Preserves sentence-ending `?`/`!` without appending duplicate `.` (`?.`).
 * 3. Keeps short conversational replies (up to 480 chars) as ONE cohesive request so the
 *    neural TTS engine produces uninterrupted prosody, natural breath pauses, and one steady voice.
 * 4. Every segment carries immutable locked voice metadata (`languageId`, `locale`, `voiceId`, `gender`).
 */

import { normalizeLanguageId } from '../i18n/languageConfig.js';
import { prepareTeluguSpeechText } from '../../utils/teluguSpeech.js';
import { resolveSegmentProsody, SPEECH_STYLES } from './speechStyle.js';
import { lockVoiceConfiguration } from './voiceRegistry.js';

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

  if (lang === 'en') {
    cleaned = cleaned
      .replace(/\(?\s*RSK\s*\)?/gi, 'Rythu Seva Kendra')
      .replace(/\(?\s*VRO\s*\)?/gi, 'Village Revenue Officer')
      .replace(/\(?\s*MAO\s*\)?/gi, 'Mandal Agricultural Officer')
      .replace(/\(?\s*PMFBY\s*\)?/gi, 'Pradhan Mantri Fasal Bima Yojana')
      .replace(/\be-?Crop\b/gi, 'e Crop')
      .replace(/\s*\/\s*/g, ' or ');
  } else if (lang === 'ta') {
    cleaned = cleaned
      .replace(/\(?\s*(?:RSK|AEC)\s*\)?/gi, 'வேளாண் விரிவாக்க மையம்')
      .replace(/\(?\s*VAO\s*\)?/gi, 'கிராம நிர்வாக அலுவலர்')
      .replace(/\(?\s*PMFBY\s*\)?/gi, 'பயிர் காப்பீட்டுத் திட்டம்')
      .replace(/\be-?Crop\b/gi, 'இ கிராப்')
      .replace(/\s*\/\s*/g, ', ');
  } else if (lang === 'kn') {
    cleaned = cleaned
      .replace(/\(?\s*RSK\s*\)?/gi, 'ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ')
      .replace(/\(?\s*VA\s*\)?/gi, 'ಗ್ರಾಮ ಲೆಕ್ಕಿಗರು')
      .replace(/\(?\s*RTC\s*\)?/gi, 'ಪಹಣಿ')
      .replace(/\(?\s*PMFBY\s*\)?/gi, 'ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ')
      .replace(/\be-?Crop\b/gi, 'ಇ ಕ್ರಾಪ್')
      .replace(/\s*\/\s*/g, ', ');
  } else if (lang === 'ml') {
    cleaned = cleaned
      .replace(/\(?\s*RSK\s*\)?/gi, 'കൃഷിഭവൻ')
      .replace(/\(?\s*AIMS\s*\)?/gi, 'എയിംസ്')
      .replace(/\(?\s*PMFBY\s*\)?/gi, 'ഫസൽ ബീമാ യോജന')
      .replace(/\be-?Crop\b/gi, 'ഇ ക്രോപ്പ്')
      .replace(/\s*\/\s*/g, ', ');
  }

  return cleaned
    .replace(/[()]/g, ', ')
    .replace(/([.?!।])\s*\n+/g, '$1 ')
    .replace(/\n+/g, '. ')
    .replace(/([?!।])\.+/g, '$1')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,{2,}/g, ',')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function sanitizeForSpokenOutput(rawText) {
  if (!rawText) return '';

  const withoutUrls = String(rawText)
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bwww\.\S+/gi, '')
    .replace(
      /\((?:apagrisnet|pmfby|te\.vikaspedia|ta\.vikaspedia|kn\.vikaspedia|ml\.vikaspedia|vikaspedia|angrau|tnagrisnet|raitamitra|keralaagriculture|agritech\.tnau|kau\.in|agriwelfare|icar)[^)]*\)/gi,
      ''
    );

  return withoutUrls.replace(/[ \t]{2,}/g, ' ').trim();
}

export const sanitizeForSpokenTelugu = sanitizeForSpokenOutput;

/**
 * Formats a concise conversational response into one unified block when under
 * `maxSegmentLength` (default 480 chars) so voice synthesis stays continuous and seamless.
 * If text exceeds `maxSegmentLength`, splits cleanly along sentence boundaries while locking
 * identical voice ID, locale, gender, and prosody across every chunk.
 */
export function buildSpeechSegments(
  rawText,
  baseStyle = SPEECH_STYLES.FRIENDLY,
  languageId = 'en',
  maxSegmentLength = 480
) {
  const locked = lockVoiceConfiguration(languageId);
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

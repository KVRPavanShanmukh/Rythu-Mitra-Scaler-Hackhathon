/**
 * Shared Telugu speech text normalizer so both the neural TTS endpoint
 * and browser SpeechSynthesis fallback pronounce Telugu numbers and
 * agricultural abbreviations clearly.
 */
export function prepareTeluguSpeechText(rawText) {
  if (!rawText) return '';

  return rawText
    .replace(/మి\.లీ\.?/g, 'మిల్లీ లీటర్ల')
    .replace(/గ్రా\.?/g, 'గ్రాముల')
    .replace(/కి\.మీ\.?/g, 'కిలోమీటర్ల')
    .replace(/ఉదా\s*:/g, 'ఉదాహరణకు,')
    .replace(/\(?\s*RSK\s*\)?/gi, 'ఆర్ ఎస్ కే')
    .replace(/^\s*1\.\s*/gm, 'మొదటిది, ')
    .replace(/^\s*2\.\s*/gm, 'రెండవది, ')
    .replace(/^\s*3\.\s*/gm, 'మూడవది, ')
    .replace(/^\s*4\.\s*/gm, 'నాల్గవది, ')
    .replace(/^\s*5\.\s*/gm, 'ఐదవది, ')
    .replace(/[()]/g, ', ')
    .replace(/\//g, ' లేదా ')
    .replace(/:/g, ',')
    .replace(/—|–/g, ', ')
    .replace(/\n+/g, '. ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,{2,}/g, ',')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Safe Telugu Speech Text Normalizer & Conversational Pause Shaper.
 *
 * Preserves Telugu number/unit safety fixes (requiring numeric prefixes on abbreviated
 * units like `10 గ్రా.` so `గ్రామం` is never altered), expands regional agricultural
 * office abbreviations cleanly, converts numeric digits to natural Telugu spoken words
 * (so `1` is spoken as `ఒకటి` / `ఒక`, never `"one tiganta"`), shapes warm conversational
 * pauses around introductory phrases and questions, and prevents double punctuation (`?.`).
 */

const TELUGU_UNITS = [
  'సున్నా',
  'ఒకటి',
  'రెండు',
  'మూడు',
  'నాలుగు',
  'ఐదు',
  'ఆరు',
  'ఏడు',
  'ఎనిమిది',
  'తొమ్మిది',
];

const TELUGU_TEENS = [
  'పది',
  'పదకొండు',
  'పన్నెండు',
  'పదమూడు',
  'పద్నాలుగు',
  'పదిహేను',
  'పదహారు',
  'పదిహేడు',
  'పద్దెనిమిది',
  'పందొమ్మిది',
];

const TELUGU_TENS = [
  '',
  'పది',
  'ఇరవై',
  'ముప్పై',
  'నలభై',
  'యాభై',
  'అరవై',
  'డెబ్బై',
  'ఎనభై',
  'తొంభై',
];

const TELUGU_ONE_UNIT_PREFIX_NOUNS =
  /^(?:ఎకరం|ఎకరా|ఎకరాలు|ఎకరాలో|ఎకరాకు|ఎకరానికి|గంట|గంటలో|గంటకు|రోజు|రోజులో|వారం|వారంలో|నెల|నెలలో|సంవత్సరం|సెకను|నిమిషం|చోట|శాతం|గ్రాము|గ్రాములు|కిలో|కిలోలు|కిలోమీటర్లు|లీటరు|లీటర్లు|మిల్లీ|బస్తా|మూట|సెంటు|విషయం|సమస్య|రకం|భాగం|పంట)(?=\s|$|[,.?!])/;

export function numberToTeluguWords(num) {
  const n = Math.floor(Number(num));
  if (!Number.isFinite(n) || n < 0) return String(num);
  if (n < 10) return TELUGU_UNITS[n];
  if (n < 20) return TELUGU_TEENS[n - 10];
  if (n < 100) {
    const ten = Math.floor(n / 10);
    const rem = n % 10;
    return rem === 0 ? TELUGU_TENS[ten] : `${TELUGU_TENS[ten]} ${TELUGU_UNITS[rem]}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    if (rem === 0) {
      return hundreds === 1 ? 'వంద' : `${TELUGU_UNITS[hundreds]} వందలు`;
    }
    const prefix = hundreds === 1 ? 'నూట' : `${TELUGU_UNITS[hundreds]} వందల`;
    return `${prefix} ${numberToTeluguWords(rem)}`;
  }
  if (n < 100000) {
    const thousands = Math.floor(n / 1000);
    const rem = n % 1000;
    if (rem === 0) {
      return thousands === 1 ? 'వెయ్యి' : `${numberToTeluguWords(thousands)} వేలు`;
    }
    const prefix = thousands === 1 ? 'వెయ్యి' : `${numberToTeluguWords(thousands)} వేల`;
    return `${prefix} ${numberToTeluguWords(rem)}`;
  }
  // Larger numbers (e.g., Farmer IDs / long reference codes): speak digit by digit cleanly
  return String(n)
    .split('')
    .map((d) => TELUGU_UNITS[Number(d)] ?? d)
    .join(' ');
}

function digitsToTeluguSpokenDigits(digitStr) {
  return String(digitStr)
    .split('')
    .map((d) => TELUGU_UNITS[Number(d)] ?? d)
    .join(' ');
}

/**
 * Converts remaining standalone/inline numeric tokens into pure Telugu words.
 * When `preserveMeasuredDosages` is true, numbers >= 2 immediately before
 * `గ్రాములు|మిల్లీ లీటర్లు|కిలోలు|కిలోమీటర్లు` are preserved for `prepareSpeechText`
 * unit-boundary compatibility, while `1` and all other numbers are converted.
 */
export function convertTeluguNumbersForSpeech(text, { preserveMeasuredDosages = false } = {}) {
  if (!text) return '';

  let out = String(text);

  // 1. Toll-free / hyphenated phone numbers like 1800-180-1551
  out = out.replace(/\b(\d{3,5})-(\d{3,4})-(\d{3,5})\b/g, (_m, a, b, c) => {
    return `${digitsToTeluguSpokenDigits(a)}, ${digitsToTeluguSpokenDigits(b)}, ${digitsToTeluguSpokenDigits(c)}`;
  });

  // 2. Numeric ranges like 1–3, 1-3, 5–6, 2-3
  out = out.replace(/\b(\d{1,4})\s*[–-]\s*(\d{1,4})\b/g, (_m, start, end) => {
    return `${numberToTeluguWords(start)} నుండి ${numberToTeluguWords(end)}`;
  });

  // 3. Percentages like 50% or 1%
  out = out.replace(/\b(\d+(?:\.\d+)?)\s*%/g, (_m, val) => {
    if (val === '1') return 'ఒక శాతం';
    if (val.includes('.')) {
      const [whole, frac] = val.split('.');
      return `${numberToTeluguWords(whole)} పాయింట్ ${digitsToTeluguSpokenDigits(frac)} శాతం`;
    }
    return `${numberToTeluguWords(val)} శాతం`;
  });

  // 4. Telugu ordinals like 1వ, 2వ, 3వ
  out = out.replace(/\b(\d{1,3})వ(?=\s|$|[,.?!])/g, (_m, num) => {
    if (num === '1') return 'ఒకటవ';
    if (num === '2') return 'రెండవ';
    if (num === '3') return 'మూడవ';
    if (num === '4') return 'నాలుగవ';
    if (num === '5') return 'ఐదవ';
    return `${numberToTeluguWords(num)}వ`;
  });

  // 5. Decimals like 1.5 or 2.5
  out = out.replace(/\b(\d+)\.(\d+)\b/g, (_m, whole, frac) => {
    return `${numberToTeluguWords(whole)} పాయింట్ ${digitsToTeluguSpokenDigits(frac)}`;
  });

  // 6. `1` followed closely by a singular Telugu measure/unit noun -> `ఒక <noun>` (e.g. `1 గంట` -> `ఒక గంట`, `1 ఎకరం` -> `ఒక ఎకరం`)
  out = out.replace(
    /(^|[\s,(:;"'“‘])1\s+([\u0C00-\u0C7F]+)/g,
    (match, prefix, nextWord) => {
      if (TELUGU_ONE_UNIT_PREFIX_NOUNS.test(nextWord)) {
        return `${prefix}ఒక ${nextWord}`;
      }
      return `${prefix}ఒకటి ${nextWord}`;
    }
  );

  // 7. Remaining integers (converting `1` -> `ఒకటి`, `2` -> `రెండు`, etc.)
  out = out.replace(/\b(\d+)\b(?:\s+(గ్రాములు|మిల్లీ\s+లీటర్లు|కిలోలు|కిలోమీటర్లు))?/g, (match, numStr, unit) => {
    if (preserveMeasuredDosages && unit && Number(numStr) >= 2) {
      return match;
    }
    if (numStr === '1' && unit) {
      return `ఒక ${unit}`;
    }
    const word =
      numStr.length >= 5 && !/^(?:19|20)\d{2}$/.test(numStr)
        ? digitsToTeluguSpokenDigits(numStr)
        : numberToTeluguWords(numStr);
    return unit ? `${word} ${unit}` : word;
  });

  return out;
}

export function prepareTeluguSpeechText(rawText) {
  if (!rawText) return '';

  const baseNormalized = String(rawText)
    .replace(/\*\*|__|`|#+/g, ' ')
    .replace(/(\d+(?:\.\d+)?)\s*మి\.లీ\.?(?=\s|$|[,.?!])/g, '$1 మిల్లీ లీటర్లు')
    .replace(/(\d+(?:\.\d+)?)\s*గ్రా\.?(?=\s|$|[,.?!])/g, '$1 గ్రాములు')
    .replace(/(\d+(?:\.\d+)?)\s*కి\.లో\.?(?=\s|$|[,.?!])/g, '$1 కిలోలు')
    .replace(/(\d+(?:\.\d+)?)\s*కి\.మీ\.?(?=\s|$|[,.?!])/g, '$1 కిలోమీటర్లు')
    .replace(/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1 మిల్లీ లీటర్లు')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 కిలోలు')
    .replace(/ఉదా\s*:/g, 'ఉదాహరణకు,')
    .replace(/\(?\s*RSK\s*\)?/gi, 'రైతు సేవా కేంద్రం')
    .replace(/\(?\s*RBK\s*\)?/gi, 'రైతు భరోసా కేంద్రం')
    .replace(/\(?\s*MAO\s*\)?/gi, 'మండల వ్యవసాయ అధికారి')
    .replace(/\(?\s*VRO\s*\)?/gi, 'గ్రామ రెవెన్యూ అధికారి')
    .replace(/\(?\s*PMFBY\s*\)?/gi, 'ప్రధానమంత్రి ఫసల్ బీమా యోజన')
    .replace(/\bNPK\b/gi, 'ఎన్ పీ కే')
    .replace(/\bDAP\b/gi, 'డీ ఏ పీ')
    .replace(/\be-?Crop\b/gi, 'ఈ క్రాప్')
    .replace(/ఈ-?క్రాప్‌?/g, 'ఈ క్రాప్')
    .replace(/^\s*1\.\s*/gm, 'మొదటిది, ')
    .replace(/^\s*2\.\s*/gm, 'రెండవది, ')
    .replace(/^\s*3\.\s*/gm, 'మూడవది, ')
    .replace(/^\s*4\.\s*/gm, 'నాల్గవది, ')
    .replace(/^\s*5\.\s*/gm, 'ఐదవది, ');

  const withTeluguNumbers = convertTeluguNumbersForSpeech(baseNormalized, {
    preserveMeasuredDosages: true,
  });

  return withTeluguNumbers
    // Gentle conversational pause after common greetings, transitions, and warnings
    .replace(/(రైతు గారూ|రైతన్నా|సరే|ముందుగా|గమనిక|మంచిది|పరవాలేదు)(?!,)\s+/g, '$1, ')
    .replace(/[()]/g, ', ')
    .replace(/\s*\/\s*/g, ' లేదా ')
    .replace(/[:;]/g, ', ')
    .replace(/—|–/g, ', ')
    // Preserve natural punctuation without creating `?.` or `!.` collisions
    .replace(/([.?!।])\s*\n+/g, '$1 ')
    .replace(/\n+/g, '. ')
    .replace(/([?!।])\.+/g, '$1')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,{2,}/g, ',')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

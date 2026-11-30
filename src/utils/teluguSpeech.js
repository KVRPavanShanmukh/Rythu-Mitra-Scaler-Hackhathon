/**
 * Safe Telugu Speech Text Normalizer & Conversational Pause Shaper.
 *
 * Preserves Telugu number/unit safety fixes (requiring numeric prefixes on abbreviated
 * units like `10 గ్రా.` so `గ్రామం` is never altered), expands regional agricultural
 * office abbreviations cleanly, shapes warm conversational pauses around introductory
 * phrases and questions, and prevents double punctuation (`?.`).
 */
export function prepareTeluguSpeechText(rawText) {
  if (!rawText) return '';

  return String(rawText)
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
    .replace(/^\s*5\.\s*/gm, 'ఐదవది, ')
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

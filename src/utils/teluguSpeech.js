/**
 * Safe Telugu Speech Text Normalizer.
 *
 * Fixes earlier unit-regex collisions (such as accidentally matching "గ్రా" inside "గ్రామం"!)
 * by requiring numeric prefixes on abbreviated units (`10 గ్రా.` vs `గ్రామం`), expanding
 * agricultural terms into natural spoken Telugu, and preventing double punctuation (`?.`).
 */
export function prepareTeluguSpeechText(rawText) {
  if (!rawText) return '';

  return String(rawText)
    .replace(/\*\*|__|`|#+/g, ' ')
    .replace(/(\d+(?:\.\d+)?)\s*మి\.లీ\.?(?=\s|$|[,.?!])/g, '$1 మిల్లీ లీటర్లు')
    .replace(/(\d+(?:\.\d+)?)\s*గ్రా\.?(?=\s|$|[,.?!])/g, '$1 గ్రాములు')
    .replace(/(\d+(?:\.\d+)?)\s*కి\.మీ\.?(?=\s|$|[,.?!])/g, '$1 కిలోమీటర్లు')
    .replace(/ఉదా\s*:/g, 'ఉదాహరణకు,')
    .replace(/\(?\s*RSK\s*\)?/gi, 'రైతు సేవా కేంద్రం')
    .replace(/\(?\s*MAO\s*\)?/gi, 'మండల వ్యవసాయ అధికారి')
    .replace(/\(?\s*VRO\s*\)?/gi, 'గ్రామ రెవెన్యూ అధికారి')
    .replace(/\(?\s*PMFBY\s*\)?/gi, 'ప్రధానమంత్రి ఫసల్ బీమా యోజన')
    .replace(/ఈ-?క్రాప్‌?/g, 'ఈ క్రాప్')
    .replace(/\be-?Crop\b/gi, 'ఈ క్రాప్')
    .replace(/^\s*1\.\s*/gm, 'మొదటిది, ')
    .replace(/^\s*2\.\s*/gm, 'రెండవది, ')
    .replace(/^\s*3\.\s*/gm, 'మూడవది, ')
    .replace(/^\s*4\.\s*/gm, 'నాల్గవది, ')
    .replace(/^\s*5\.\s*/gm, 'ఐదవది, ')
    .replace(/[()]/g, ', ')
    .replace(/\s*\/\s*/g, ' లేదా ')
    .replace(/:/g, ',')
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

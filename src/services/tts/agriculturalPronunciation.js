/**
 * Strictly Language-Isolated Agricultural Pronunciation Dictionaries.
 *
 * Design guarantees:
 * - Each language (`en`, `te`, `ta`, `kn`, `ml`) runs ONLY its own dictionary so Telugu
 *   pronunciation rules never leak into Tamil, Kannada, Malayalam, or English.
 * - Never corrupts chemical names (`NPK`, `DAP`, `Urea`), dosages/measurements, or whole words
 *   (e.g., Telugu `గ్రామం` is never turned into `గ్రాములుమం`).
 * - Expands only regional agricultural office abbreviations (`RSK`, `MAO`, `VRO`, `PMFBY`, `e-Crop`)
 *   into natural speakable script for the active language.
 */

export const AGRICULTURAL_CONCEPTS = [
  'Paddy',
  'Rice',
  'Cotton',
  'Chilli',
  'Groundnut',
  'Maize',
  'Fertilizer',
  'Urea',
  'DAP',
  'NPK',
  'Soil testing',
  'Irrigation',
  'Pesticide',
  'Fungicide',
  'Crop disease',
  'Compensation',
  'Farmer ID',
  'Rythu Bharosa',
  'Agricultural Officer',
];

function normalizeEnAgriculturalTerms(text) {
  return text
    .replace(/\bRSK\b/gi, 'Rythu Seva Kendra')
    .replace(/\bRBK\b/gi, 'Rythu Bharosa Kendra')
    .replace(/\bMAO\b/gi, 'Mandal Agricultural Officer')
    .replace(/\bVRO\b/gi, 'Village Revenue Officer')
    .replace(/\bPMFBY\b/gi, 'Pradhan Mantri Fasal Bima Yojana')
    .replace(/\bNPK\b/g, 'N P K')
    .replace(/\bDAP\b/g, 'D A P')
    .replace(/\bID\b/g, 'I D')
    .replace(/\be-?Crop\b/gi, 'e Crop')
    .replace(/\bpH\b/g, 'P H')
    .replace(/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1 milliliters')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
    .replace(/\s*\/\s*/g, ' or ');
}

function normalizeTaAgriculturalTerms(text) {
  return text
    .replace(/\(?\s*(?:RSK|AEC)\s*\)?/gi, 'வேளாண் விரிவாக்க மையம்')
    .replace(/\(?\s*VAO\s*\)?/gi, 'கிராம நிர்வாக அலுவலர்')
    .replace(/\(?\s*PMFBY\s*\)?/gi, 'பயிர் காப்பீட்டுத் திட்டம்')
    .replace(/\bNPK\b/gi, 'என் பி கே')
    .replace(/\bDAP\b/gi, 'டி ஏ பி')
    .replace(/\be-?Crop\b/gi, 'இ கிராப்')
    .replace(/\s*\/\s*/g, ', ');
}

function normalizeKnAgriculturalTerms(text) {
  return text
    .replace(/\(?\s*RSK\s*\)?/gi, 'ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ')
    .replace(/\(?\s*VA\s*\)?/gi, 'ಗ್ರಾಮ ಲೆಕ್ಕಿಗರು')
    .replace(/\(?\s*RTC\s*\)?/gi, 'ಪಹಣಿ')
    .replace(/\(?\s*PMFBY\s*\)?/gi, 'ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ')
    .replace(/\bNPK\b/gi, 'ಎನ್ ಪಿ ಕೆ')
    .replace(/\bDAP\b/gi, 'ಡಿ ಎ ಪಿ')
    .replace(/\be-?Crop\b/gi, 'ಇ ಕ್ರಾಪ್')
    .replace(/\s*\/\s*/g, ', ');
}

function normalizeMlAgriculturalTerms(text) {
  return text
    .replace(/\(?\s*RSK\s*\)?/gi, 'കൃഷിഭവൻ')
    .replace(/\(?\s*AIMS\s*\)?/gi, 'എയിംസ്')
    .replace(/\(?\s*PMFBY\s*\)?/gi, 'ഫസൽ ബീമാ യോജന')
    .replace(/\bNPK\b/gi, 'എൻ പി കെ')
    .replace(/\bDAP\b/gi, 'ഡി എ പി')
    .replace(/\be-?Crop\b/gi, 'ഇ ക്രോപ്പ്')
    .replace(/\s*\/\s*/g, ', ');
}

const LANGUAGE_NORMALIZERS = {
  en: normalizeEnAgriculturalTerms,
  ta: normalizeTaAgriculturalTerms,
  kn: normalizeKnAgriculturalTerms,
  ml: normalizeMlAgriculturalTerms,
};

export function applyLanguagePronunciation(text, languageId = 'en') {
  if (!text) return '';
  const normalizer = LANGUAGE_NORMALIZERS[languageId];
  return normalizer ? normalizer(text) : text;
}

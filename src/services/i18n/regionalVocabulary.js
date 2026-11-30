/**
 * Language-separated Regional Contexts & Agricultural Vocabulary Normalization.
 *
 * IMPORTANT:
 * Regional vocabulary helps the assistant understand local words for crops,
 * symptoms, pests, and weather across South Indian farming regions.
 * It does NOT claim regional spoken TTS accents where neural TTS provides only
 * standard Indian voices (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`).
 */

import { getLanguageConfig, normalizeLanguageId } from './languageConfig.js';

export const REGIONAL_CONTEXTS_BY_LANGUAGE = {
  en: [
    {
      regionId: 'indian_english',
      stateId: 'in',
      stateLabel: 'India',
      label: 'Standard English (Indian English)',
      shortLabel: 'Standard English',
      districts: 'Standard pan-India & translation-ready English baseline (Google Translate / Standard)',
      samplePhrase: 'Clear standard South Indian farming terminology',
    },
  ],
  te: [
    {
      regionId: 'coastal',
      stateId: 'ap',
      stateLabel: 'ఆంధ్రప్రదేశ్',
      label: 'కోస్తా ఆంధ్ర యాస (Coastal Andhra)',
      shortLabel: 'కోస్తా ఆంధ్ర',
      districts: 'గుంటూరు, కృష్ణా, గోదావరి, ప్రకాశం, నెల్లూరు',
      samplePhrase: 'చేనులో పైరు బాగుండాలంటే ఇలా చేయండి',
    },
    {
      regionId: 'rayalaseema',
      stateId: 'ap',
      stateLabel: 'ఆంధ్రప్రదేశ్',
      label: 'రాయలసీమ యాస (Rayalaseema)',
      shortLabel: 'రాయలసీమ',
      districts: 'అనంతపురం, కర్నూలు, కడప, చిత్తూరు, తిరుపతి',
      samplePhrase: 'చేలో పంటను జాగ్రత్తగా సూసుకోండి అన్నయ్యా',
    },
    {
      regionId: 'uttarandhra',
      stateId: 'ap',
      stateLabel: 'ఆంధ్రప్రదేశ్',
      label: 'ఉత్తరాంధ్ర యాస (Uttarandhra)',
      shortLabel: 'ఉత్తరాంధ్ర',
      districts: 'శ్రీకాకుళం, విజయనగరం, విశాఖపట్నం, అనకాపల్లి',
      samplePhrase: 'మడిలో ఇలా సెయ్యండి బాబూ, మంచిది',
    },
    {
      regionId: 'telangana',
      stateId: 'ts',
      stateLabel: 'తెలంగాణ',
      label: 'తెలంగాణ యాస (Telangana)',
      shortLabel: 'తెలంగాణ',
      districts: 'వరంగల్, నల్గొండ, నిజామాబాద్, కరీంనగర్, ఖమ్మం',
      samplePhrase: 'చేనుల ఇట్లా జెయ్యుర్రి రైతన్నా, మస్తుగ ఉంటది',
    },
    {
      regionId: 'standard',
      stateId: 'other',
      stateLabel: 'ఇతర ప్రాంతం',
      label: 'సాధారణ తెలుగు (Standard Telugu)',
      shortLabel: 'సాధారణ తెలుగు',
      districts: 'సరిహద్దు ప్రాంతాలు & ప్రామాణిక అనువాద రూపం (Google Translate / Standard)',
      samplePhrase: 'మీ పంట సమస్యకు స్పష్టమైన ప్రామాణిక తెలుగులో సలహా',
    },
  ],
  ta: [
    {
      regionId: 'chennai_north',
      stateId: 'tn',
      stateLabel: 'தமிழ்நாடு',
      label: 'சென்னை / வட தமிழ்நாடு (Chennai & Northern TN)',
      shortLabel: 'வட தமிழ்நாடு',
      districts: 'சென்னை, காஞ்சிபுரம், திருவள்ளூர், வேலூர், கடலூர்',
      samplePhrase: 'வயலில் பயிரை பாதுகாப்பாக கவனிக்கவும்',
    },
    {
      regionId: 'kongu',
      stateId: 'tn',
      stateLabel: 'தமிழ்நாடு',
      label: 'கொங்கு பகுதி (Kongu Region)',
      shortLabel: 'கொங்கு',
      districts: 'கோயம்புத்தூர், ஈரோடு, திருப்பூர், சேலம், நாமக்கல்',
      samplePhrase: 'தோட்டத்தில் பயிருக்கு சரியான கவனிப்பு தேவைங்க',
    },
    {
      regionId: 'madurai_south',
      stateId: 'tn',
      stateLabel: 'தமிழ்நாடு',
      label: 'மதுரை / தென் தமிழ்நாடு (Madurai & Southern TN)',
      shortLabel: 'தென் தமிழ்நாடு',
      districts: 'மதுரை, தேனி, திண்டுக்கல், திருநெல்வேலி, தஞ்சாவூர்',
      samplePhrase: 'கழனியில் நெற்பயிரை கவனமாகப் பாருங்கள்',
    },
    {
      regionId: 'standard',
      stateId: 'tn',
      stateLabel: 'தமிழ்நாடு',
      label: 'பொதுத் தமிழ் (Standard Tamil)',
      shortLabel: 'பொதுத் தமிழ்',
      districts: 'அனைத்து தமிழ்நாடு & பொது மொழிபெயர்ப்பு தரம் (Google Translate / Standard)',
      samplePhrase: 'உங்கள் பயிர் பிரச்சனைக்குத் தெளிவான பொதுத் தமிழில் ஆலோசனை',
    },
  ],
  kn: [
    {
      regionId: 'bengaluru_south',
      stateId: 'ka',
      stateLabel: 'ಕರ್ನಾಟಕ',
      label: 'ಬೆಂಗಳೂರು / ದಕ್ಷಿಣ ಕರ್ನಾಟಕ (Bengaluru & South KA)',
      shortLabel: 'ದಕ್ಷಿಣ ಕರ್ನಾಟಕ',
      districts: 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ, ತುಮಕೂರು, ಕೋಲಾರ, ರಾಮನಗರ',
      samplePhrase: 'ಹೊಲದಲ್ಲಿ ಬೆಳೆಗೆ ಸರಿಯಾದ ಆರೈಕೆ ಮಾಡಿ',
    },
    {
      regionId: 'mysuru',
      stateId: 'ka',
      stateLabel: 'ಕರ್ನಾಟಕ',
      label: 'ಮೈಸೂರು ಪ್ರಾಂತ್ಯ (Mysuru Region)',
      shortLabel: 'ಮೈಸೂರು',
      districts: 'ಮೈಸೂರು, ಮಂಡ್ಯ, ಹಾಸನ, ಚಾಮರಾಜನಗರ',
      samplePhrase: 'ಗದ್ದೆಯಲ್ಲಿ ಬೆಳೆಯನ್ನು ಜಾಗರೂಕತೆಯಿಂದ ನೋಡಿ',
    },
    {
      regionId: 'north_karnataka',
      stateId: 'ka',
      stateLabel: 'ಕರ್ನಾಟಕ',
      label: 'ಉತ್ತರ ಕರ್ನಾಟಕ (North Karnataka)',
      shortLabel: 'ಉತ್ತರ ಕರ್ನಾಟಕ',
      districts: 'ಧಾರವಾಡ, ಹುಬ್ಬಳ್ಳಿ, ಬೆಳಗಾವಿ, ಕಲಬುರಗಿ, ರಾಯಚೂರು',
      samplePhrase: 'ಹೊಲದಾಗ ಬೆಳೆ ನೋಡಿಕೋರಿ ರೈತರೇ',
    },
    {
      regionId: 'coastal_karnataka',
      stateId: 'ka',
      stateLabel: 'ಕರ್ನಾಟಕ',
      label: 'ಕರಾವಳಿ ಕರ್ನಾಟಕ (Coastal Karnataka)',
      shortLabel: 'ಕರಾವಳಿ',
      districts: 'ಮಂಗಳೂರು, ಉಡುಪಿ, ಉತ್ತರ ಕನ್ನಡ',
      samplePhrase: 'ತೋಟ ಮತ್ತು ಗದ್ದೆಯಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿ',
    },
    {
      regionId: 'standard',
      stateId: 'ka',
      stateLabel: 'ಕರ್ನಾಟಕ',
      label: 'ಪ್ರಮಾಣಿತ ಕನ್ನಡ (Standard Kannada)',
      shortLabel: 'ಪ್ರಮಾಣಿತ ಕನ್ನಡ',
      districts: 'ಎಲ್ಲಾ ಕರ್ನಾಟಕ ಮತ್ತು ಪ್ರಮಾಣಿತ ಅನುವಾದ ರೂಪ (Google Translate / Standard)',
      samplePhrase: 'ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆಗೆ ಸ್ಪಷ್ಟವಾದ ಪ್ರಮಾಣಿತ ಕನ್ನಡದಲ್ಲಿ ಸಲಹೆ',
    },
  ],
  ml: [
    {
      regionId: 'malabar',
      stateId: 'kl',
      stateLabel: 'കേരളം',
      label: 'മലബാർ (Malabar)',
      shortLabel: 'മലബാർ',
      districts: 'കോഴിക്കോട്, മലപ്പുറം, കണ്ണൂർ, കാസർകോട്, വയനാട്',
      samplePhrase: 'കൃഷിയിടത്തിൽ വിളകൾ ശ്രദ്ധയോടെ നോക്കുക',
    },
    {
      regionId: 'central_kerala',
      stateId: 'kl',
      stateLabel: 'കേരളം',
      label: 'മധ്യ കേരളം (Central Kerala)',
      shortLabel: 'മധ്യ കേരളം',
      districts: 'തൃശ്ശൂർ, പാലക്കാട്, എറണാകുളം, ഇടുക്കി',
      samplePhrase: 'പാടത്ത് വെള്ളം കെട്ടിനിൽക്കാതെ ശ്രദ്ധിക്കുക',
    },
    {
      regionId: 'travancore',
      stateId: 'kl',
      stateLabel: 'കേരളം',
      label: 'തിരുവിതാംകൂർ / തെക്കൻ കേരളം (Travancore / South)',
      shortLabel: 'തെക്കൻ കേരളം',
      districts: 'തിരുവനന്തപുരം, കൊല്ലം, ആലപ്പുഴ, കോട്ടയം, പത്തനംതിട്ട',
      samplePhrase: 'കൃഷിയിലെ മാറ്റങ്ങൾ ഉടൻ കൃഷിഭവനിൽ അറിയിക്കുക',
    },
    {
      regionId: 'standard',
      stateId: 'kl',
      stateLabel: 'കേരളം',
      label: 'പ്രമാണ മലയാളം (Standard Malayalam)',
      shortLabel: 'പ്രമാണ മലയാളം',
      districts: 'എല്ലാ കേരളവും സ്റ്റാൻഡേർഡ് പരിഭാഷാ രൂപവും (Google Translate / Standard)',
      samplePhrase: 'നിങ്ങളുടെ വിള പ്രശ്നത്തിന് വ്യക്തമായ പ്രമാണ മലയാളത്തിൽ നിർദ്ദേശം',
    },
  ],
};

/**
 * Separate normalization dictionaries for each supported language.
 */
const VOCABULARY_DICTIONARIES = {
  en: {
    common: [
      ['chilies', 'chilli'],
      ['chillies', 'chilli'],
      ['mirchi', 'chilli'],
      ['rice crop', 'paddy'],
      ['corn', 'maize'],
      ['peanut', 'groundnut'],
      ['yellowing', 'yellow'],
      ['leaves turning yellow', 'yellow'],
      ['leaf spot', 'spots'],
      ['leaf spots', 'spots'],
      ['insects', 'pest'],
      ['bugs', 'pest'],
      ['worms', 'pest'],
      ['withered', 'wilting'],
      ['washed away', 'flood'],
      ['cyclone', 'flood'],
      ['heavy rains', 'heavy rain'],
      ['crop damage', 'crop loss'],
      ['relief fund', 'compensation'],
      ['input subsidy', 'compensation'],
    ],
  },
  te: {
    common: [
      ['వేరు శనగ', 'వేరుశనగ'],
      ['చెనక్కాయ', 'వేరుశనగ'],
      ['పల్లీ', 'వేరుశనగ'],
      ['మిరప', 'మిర్చి'],
      ['వడ్లు', 'వరి'],
      ['చీడ', 'పురుగు'],
      ['పురుగులు పడుతున్నాయి', 'పురుగులు'],
      ['పెరగడం లేదు', 'ఎదుగుదల తక్కువ'],
      ['సరిగా పెరగ', 'ఎదుగుదల తక్కువ'],
      ['yellowing', 'పసుపు'],
      ['yellow', 'పసుపు'],
      ['spots', 'మచ్చలు'],
      ['spot', 'మచ్చ'],
      ['wilting', 'వాడు'],
      ['wilt', 'వాడు'],
      ['drying', 'ఎండిపో'],
      ['dry', 'ఎండిపో'],
      ['root rot', 'వేరు కుళ్ళు'],
      ['pest', 'పురుగు'],
      ['insects', 'పురుగులు'],
      ['worms', 'పురుగులు'],
      ['poor growth', 'ఎదుగుదల తక్కువ'],
    ],
    coastal: [
      ['చేనులో', 'పొలంలో'],
      ['తోటలో', 'పొలంలో'],
    ],
    rayalaseema: [
      ['చేలో', 'పొలంలో'],
      ['సూడండి', 'చూడండి'],
      ['సెప్ప', 'చెప్ప'],
      ['బూడిద మచ్చ', 'మచ్చ'],
      ['ఎర్ర నల్లి', 'నల్లి'],
      ['వాడిపోతాంది', 'వాడిపో'],
    ],
    uttarandhra: [
      ['మడిలో', 'పొలంలో'],
      ['పాదిలో', 'పొలంలో'],
      ['సెయ్య', 'చేయ'],
      ['వంగిపో', 'వాడు'],
      ['ఎండిపోతాంది', 'ఎండిపో'],
    ],
    telangana: [
      ['చేనుల', 'పొలంలో'],
      ['పంటల', 'పొలంలో'],
      ['జెయ్య', 'చేయ'],
      ['మస్తుగ', 'చాలా'],
      ['రాలిపోతున్నయ్', 'రాలిపో'],
    ],
  },
  ta: {
    common: [
      ['மிளகா', 'மிளகாய்'],
      ['நெல் பயிர்', 'நெற்பயிர்'],
      ['நிலக்கடலை', 'வேர்க்கடலை'],
      ['மல்லாட்டை', 'வேர்க்கடலை'],
      ['பஞ்சு', 'பருத்தி'],
      ['சோளம்', 'மக்காச்சோளம்'],
      ['வாடிப் போச்சு', 'வாடுகிறது'],
      ['மஞ்சள் ஆகுது', 'மஞ்சள்'],
      ['பூச்சி விழுந்து', 'பூச்சி'],
      ['அழுகிப்போச்சு', 'அழுகல்'],
      ['நாசமாச்சு', 'சேதமடைந்துவிட்டது'],
      ['அழிந்துவிட்டது', 'சேதமடைந்துவிட்டது'],
      ['காப்பீடு', 'பயிர் காப்பீடு'],
    ],
    chennai_north: [
      ['வயல்ல', 'வயலில்'],
      ['தண்ணில', 'தண்ணீரில்'],
    ],
    kongu: [
      ['காட்டுல', 'வயலில்'],
      ['தோட்டத்துல', 'வயலில்'],
      ['புழுவு', 'பூச்சி'],
      ['மழை பேஞ்சு', 'கனமழையால்'],
    ],
    madurai_south: [
      ['கழனியில்', 'வயலில்'],
      ['கழனில', 'வயலில்'],
      ['நெல்லு', 'நெற்பயிர்'],
      ['மஞ்சள் நோய்', 'மஞ்சள்'],
    ],
  },
  kn: {
    common: [
      ['ಮೆಣಸು', 'ಮೆಣಸಿನಕಾಯಿ'],
      ['ಬತ್ತ', 'ಭತ್ತ'],
      ['ನೆಲಗಡಲೆ', 'ಶೇಂಗಾ'],
      ['ಕಡಲೆಕಾಯಿ', 'ಶೇಂಗಾ'],
      ['ಹುಳ', 'ಕೀಟ'],
      ['ಒಣಗಿ ಹೋಗಿದೆ', 'ಒಣಗುತ್ತಿದೆ'],
      ['ಹಳದಿ ಬಣ್ಣ', 'ಹಳದಿ'],
      ['ಕೊಳೆತಿದೆ', 'ಕೊಳೆ ರೋಗ'],
      ['ನಾಶವಾಗಿದೆ', 'ಹಾನಿಯಾಗಿದೆ'],
      ['ಪರಿಹಾರ', 'ಬೆಳೆ ಪರಿಹಾರ'],
    ],
    bengaluru_south: [['ಗದ್ದೆಯಲ್ಲಿ', 'ಹೊಲದಲ್ಲಿ']],
    mysuru: [['ಗದ್ದೇಲಿ', 'ಹೊಲದಲ್ಲಿ'], ['ಬೆಳೆ ಬಾಡ್ತಾ ಇದೆ', 'ಬಾಡುತ್ತಿದೆ']],
    north_karnataka: [
      ['ಹೊಲದಾಗ', 'ಹೊಲದಲ್ಲಿ'],
      ['ಬಾಳ ಮಳೆ', 'ಭಾರಿ ಮಳೆ'],
      ['ಬೆಳಿ ಹಾಳಾಗೈತಿ', 'ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ'],
      ['ಸೇಂಗಾ', 'ಶೇಂಗಾ'],
    ],
    coastal_karnataka: [
      ['ಕಂಡದಲ್ಲಿ', 'ಹೊಲದಲ್ಲಿ'],
      ['ನೀರು ನಿಂತು', 'ನೆರೆ'],
    ],
  },
  ml: {
    common: [
      ['നെൽ', 'നെൽകൃഷി'],
      ['നെല്ല്', 'നെൽകൃഷി'],
      ['മുളക്', 'പച്ചമുളക്'],
      ['കപ്പലണ്ടി', 'നിലക്കടല'],
      ['മഞ്ഞളിക്കുന്നു', 'മഞ്ഞനിറം'],
      ['വാടിപ്പോയി', 'വാടുന്നു'],
      ['കീടം', 'കീടബാധ'],
      ['നശിച്ചു', 'നശിച്ചുപോയി'],
      ['ഇൻഷുറൻസ്', 'വിള ഇൻഷുറൻസ്'],
      ['നഷ്ടപരിഹാരം', 'സഹായം'],
    ],
    malabar: [
      ['വയലിൽ', 'പാടത്ത്'],
      ['കണ്ടത്തിൽ', 'പാടത്ത്'],
      ['നല്ല മഴ', 'കനത്ത മഴ'],
    ],
    central_kerala: [
      ['നിലത്ത്', 'പാടത്ത്'],
      ['വെള്ളം കേറി', 'വെള്ളപ്പൊക്കം'],
    ],
    travancore: [
      ['ഏലായിൽ', 'പാടത്ത്'],
      ['മഴ കാരണം', 'കനത്ത മഴ'],
    ],
  },
};

/**
 * Ambiguous local expressions that can refer to more than one crop or issue
 * across regions; triggers a gentle clarifying question rather than guessing.
 */
const AMBIGUOUS_TERMS_BY_LANGUAGE = {
  te: [
    {
      pattern: /(^|\s)(శనగ|శెనగ)(\s|$)/,
      clarification: {
        prompt: 'మీరు చెప్పిన "శనగ" వేరుశనగ (పల్లీ) గురించా, లేదా శనగలు (చిక్‌పీ) గురించా?',
        options: ['వేరుశనగ', 'ఇతర పంట'],
      },
    },
  ],
  ta: [
    {
      pattern: /(^|\s)கடலை(\s|$)/,
      clarification: {
        prompt: 'நீங்கள் குறிப்பிட்ட "கடலை" நிலக்கடலை (வேர்க்கடலை) பற்றியதா அல்லது கொண்டைக்கடலை பற்றியதா?',
        options: ['வேர்க்கடலை', 'மற்ற பயிர்'],
      },
    },
  ],
  kn: [
    {
      pattern: /(^|\s)ಜೋಳ(\s|$)/,
      clarification: {
        prompt: 'ನೀವು ಹೇಳಿದ "ಜೋಳ" ಮೆಕ್ಕೆಜೋಳ (Maize) ಬಗ್ಗೆಯೋ ಅಥವಾ ಬಿಳಿ ಜೋಳ (Jowar) ಬಗ್ಗೆಯೋ?',
        options: ['ಮೆಕ್ಕೆಜೋಳ', 'ಇತರ ಬೆಳೆ'],
      },
    },
  ],
  ml: [],
  en: [],
};

export function getRegionsForLanguage(languageId) {
  const normalized = normalizeLanguageId(languageId);
  return (
    REGIONAL_CONTEXTS_BY_LANGUAGE[normalized] ||
    REGIONAL_CONTEXTS_BY_LANGUAGE.en
  );
}

export function getRegionMeta(languageId, regionId) {
  const langConfig = getLanguageConfig(languageId);
  const regions = getRegionsForLanguage(langConfig.id);
  const found = regions.find((r) => r.regionId === regionId);
  return found || regions[0];
}

export function normalizeRegionalExpressions(
  rawText,
  regionOrLanguage = 'en',
  maybeRegionId = null
) {
  const cleaned = (rawText || '').trim().toLowerCase();
  if (!cleaned) return '';

  // Support both (rawText, slangId) legacy Telugu calls and (rawText, languageId, regionId)
  const languageId =
    maybeRegionId !== null
      ? normalizeLanguageId(regionOrLanguage)
      : REGIONAL_CONTEXTS_BY_LANGUAGE.te.some(
            (r) => r.regionId === regionOrLanguage
          )
        ? 'te'
        : normalizeLanguageId(regionOrLanguage);

  const regionId =
    maybeRegionId ||
    (REGIONAL_CONTEXTS_BY_LANGUAGE.te.some((r) => r.regionId === regionOrLanguage)
      ? regionOrLanguage
      : getLanguageConfig(languageId).defaultRegionId);

  const dict = VOCABULARY_DICTIONARIES[languageId] || VOCABULARY_DICTIONARIES.en;
  const rules = [...(dict.common || []), ...(dict[regionId] || [])];

  let normalized = cleaned;
  for (const [regionalTerm, canonicalTerm] of rules) {
    normalized = normalized.replaceAll(regionalTerm.toLowerCase(), canonicalTerm.toLowerCase());
  }
  return normalized;
}

export function detectAmbiguousRegionalTerm(rawText, languageId) {
  const cleaned = (rawText || '').trim();
  if (!cleaned) return null;
  const normalizedLang = normalizeLanguageId(languageId);
  const entries = AMBIGUOUS_TERMS_BY_LANGUAGE[normalizedLang] || [];
  for (const entry of entries) {
    if (entry.pattern.test(cleaned)) {
      return entry.clarification;
    }
  }
  return null;
}

// Preserved Telugu slang screen adapter so existing coastal/rayalaseema/uttarandhra/telangana UI rendering stays intact
export function formatTextInRegionalSlang(standardText, languageId, regionId) {
  if (!standardText) return '';
  if (normalizeLanguageId(languageId) !== 'te') return standardText;
  if (!regionId || regionId === 'standard') return standardText;

  let text = standardText;

  if (regionId === 'coastal') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్కారం అండీ, మన రైతన్నా!')
      .replace(/సురక్షితమైన మొదటి జాగ్రత్తలు:/g, 'రైతన్నా, మొదట ఈ జాగ్రత్తలు తీసుకోండి:')
      .replace(/పొలంలో/g, 'చేనులో')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు');
    return text;
  }

  if (regionId === 'rayalaseema') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే అన్నయ్యా!')
      .replace(/పొలంలో/g, 'చేలో')
      .replace(/చూడండి/g, 'సూడండి')
      .replace(/చేయండి/g, 'సేయండి')
      .replace(/చెప్పండి/g, 'సెప్పండి')
      .replace(/వస్తుంది/g, 'వస్తాది');
    return `అన్నయ్యా, ${text}`;
  }

  if (regionId === 'uttarandhra') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే బాబూ!')
      .replace(/పొలంలో/g, 'మడిలో')
      .replace(/చూడండి/g, 'సూడండి')
      .replace(/చేయండి/g, 'సెయ్యండయ్యా')
      .replace(/చెప్పండి/g, 'సెప్పండి');
    return `బాబూ, ${text}`;
  }

  if (regionId === 'telangana') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే రైతన్నా! ఎట్లున్నవ్?')
      .replace(/పొలంలో/g, 'చేనుల')
      .replace(/చూడండి/g, 'సూడుర్రి')
      .replace(/చేయండి/g, 'జెయ్యాలె')
      .replace(/చెప్పండి/g, 'సెప్పుర్రి')
      .replace(/వస్తుంది/g, 'వస్తది');
    return text;
  }

  return text;
}

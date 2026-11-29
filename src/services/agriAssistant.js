import {
  formatTextInSlang,
  getSlangMeta,
  normalizeRegionalExpressions,
} from '../utils/teluguSlang.js';
import {
  classifyAgriculturalIntent,
  INTENTS,
} from './intentClassifier.js';
import { SPEECH_STYLES } from './tts/speechStyle.js';

export { INTENTS, classifyAgriculturalIntent, SPEECH_STYLES };

/**
 * Interactive Multi-Turn Agricultural Conversation Engine for Rythu Mitra.
 *
 * - Asks one clear question at a time with clickable Telugu options.
 * - Remembers previously provided details (crop, location, acres, extent, date, insurance)
 *   and skips redundant questions dynamically.
 * - Keeps `voiceText` concise and natural (never reading URLs or option chips aloud).
 * - Never invents compensation amounts, percentages, deadlines, or unverified chemical dosages.
 */

const CROP_PROFILES = [
  {
    id: 'chilli',
    label: 'మిర్చి',
    keywords: ['మిర్చి', 'మిరప', 'మిరపకాయ', 'మిరపతోట', 'chilli', 'chili', 'mirchi'],
  },
  {
    id: 'paddy',
    label: 'వరి',
    keywords: ['వరి', 'వడ్లు', 'వరిచేను', 'వరిపైరు', 'నారుమడి', 'ధాన్యం', 'paddy', 'rice'],
  },
  {
    id: 'cotton',
    label: 'పత్తి',
    keywords: ['పత్తి', 'పత్తిచేను', 'పత్తిపంట', 'పత్తి కాయలు', 'cotton'],
  },
  {
    id: 'maize',
    label: 'మొక్కజొన్న',
    keywords: ['మొక్కజొన్న', 'మొక్క జొన్న', 'జొన్న', 'maize', 'corn'],
  },
  {
    id: 'groundnut',
    label: 'వేరుశనగ',
    keywords: ['వేరుశనగ', 'వేరు శనగ', 'శనగ', 'చెనక్కాయ', 'పల్లీ', 'groundnut', 'peanut'],
  },
  {
    id: 'tomato',
    label: 'టమాటా',
    keywords: ['టమాటా', 'టమోటా', 'టమాటో', 'వంకాయ', 'బెండ', 'కూరగాయ', 'tomato'],
  },
];

const SYMPTOM_PROFILES = [
  {
    id: 'spots-blight',
    label: 'ఆకులపై మచ్చలు',
    keywords: ['పసుపు మచ్చలు', 'పసుపు మచ్చ', 'మచ్చలు', 'మచ్చ', 'అగ్గి', 'తుప్పు', 'బూడిద', 'spots', 'spot', 'blight', 'rust'],
  },
  {
    id: 'yellowing',
    label: 'ఆకులు పసుపుగా మారడం',
    keywords: ['పసుపు రంగులోకి', 'పసుపు అవుతున్నాయి', 'పసుపు రంగు', 'పసుపు', 'పచ్చ', 'yellowing', 'yellow'],
  },
  {
    id: 'stunted-growth',
    label: 'పెరుగుదల తక్కువగా ఉండటం',
    keywords: ['ఎదుగుదల తక్కువ', 'పెరగడం లేదు', 'సరిగా పెరగ', 'ఎదగట్లే', 'బలహీన', 'poor growth', 'stunted'],
  },
  {
    id: 'curl-thrips',
    label: 'ఆకులు ముడుచుకోవడం',
    keywords: ['ముడత', 'ముడుచు', 'తామర', 'నల్లి', 'తెల్లదోమ', 'curl', 'thrips', 'mites'],
  },
  {
    id: 'hopper-sucking',
    label: 'దోమపోటు / రసం పీల్చే పురుగులు',
    keywords: ['దోమపోటు', 'దోమ పోటు', 'సుడిదోమ', 'దోమ', 'రసం పీల్చు', 'రసం పీల్చే', 'hopper', 'whitefly'],
  },
  {
    id: 'borer-worm',
    label: 'పురుగుల సమస్య',
    keywords: ['పురుగులు', 'పురుగు', 'కత్తెర', 'లద్దె', 'గులాబీ', 'కాండం తొలుచు', 'insects', 'pest', 'worm'],
  },
  {
    id: 'wilt-rot',
    label: 'ఆకులు ఎండిపోవడం / వాడు తెగులు',
    keywords: ['వాడిపో', 'వాడు', 'ఎండిపోతున్నాయి', 'ఎండిపో', 'ఎండు', 'కుళ్ళు', 'వేరు కుళ్ళు', 'wilting', 'wilt', 'drying', 'dry'],
  },
];

const COMPLETION_OPTIONS = [
  'అవును, మరింత సమాచారం కావాలి',
  'ప్రభుత్వ వెబ్సైట్లు చూపించండి',
  'లేదు, ధన్యవాదాలు',
];

const SAVE_TO_NOTES_OPTIONS = ['నోట్స్లో సేవ్ చేయండి', 'అవసరం లేదు'];

const OFFICIAL_COMPENSATION_LINKS = [
  {
    title: 'AP వ్యవసాయ శాఖ పోర్టల్ (apagrisnet.gov.in)',
    description: 'రాష్ట్ర ప్రభుత్వ పంట నష్టం ప్రకటనలు, రైతు సేవా కేంద్రం సూచనలు తనిఖీ చేయండి.',
    url: 'https://www.apagrisnet.gov.in/',
    type: 'guide',
  },
  {
    title: 'ప్రధానమంత్రి ఫసల్ బీమా యోజన (pmfby.gov.in)',
    description: 'మీ పంట బీమా నమోదు స్థితి మరియు పంట నష్టం క్లెయిమ్ వివరాలను తనిఖీ చేయండి.',
    url: 'https://pmfby.gov.in/',
    type: 'guide',
  },
  {
    title: 'వికాస్‌పీడియా తెలుగు పథకాలు (te.vikaspedia.in)',
    description: 'రైతుల కోసం ఉన్న ప్రభుత్వ పథకాలు మరియు అర్హత నియమాల గురించి తెలుగులో చదవండి.',
    url: 'https://te.vikaspedia.in/agriculture/policies-and-schemes',
    type: 'guide',
  },
];

const OFFICIAL_AGRI_LINKS = [
  {
    title: 'ఆచార్య ఎన్.జి. రంగా వ్యవసాయ విశ్వవిద్యాలయం (ANGRAU)',
    description: 'ఆంధ్రప్రదేశ్ పంటల సస్యరక్షణ మరియు అధికారిక వ్యవసాయ సలహాలు చూడండి.',
    url: 'https://angrau.ac.in/',
    type: 'guide',
  },
  {
    title: 'వికాస్‌పీడియా / ICAR తెలుగు సమాచారం',
    description: 'పంటల సాగు పద్ధతులు మరియు తెగుళ్ల నియంత్రణపై ప్రాథమిక సమాచారం చదవండి.',
    url: 'https://te.vikaspedia.in/agriculture/crop-production',
    type: 'guide',
  },
];

function findBestProfile(text, profiles) {
  let best = null;
  let bestScore = 0;

  for (const profile of profiles) {
    let score = 0;
    for (const keyword of profile.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        score += keyword.length >= 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }
  return best;
}

const KNOWN_LOCATION_CHIPS = [
  'విజయవాడ దగ్గర గన్నవరం',
  'విజయవాడ గ్రామీణ ప్రాంతం',
  'అమరావతి ప్రాంతం',
];

const EXACT_LOCATION_REGEX =
  /([\u0C00-\u0C7Fa-zA-Z0-9_-]{2,}\s*(?:మండలం|మండలంలో|గ్రామం|గ్రామంలో|ఊరు|ఊర్లో|mandal|village))/i;
const VAGUE_AREA_REGEX =
  /([\u0C00-\u0C7Fa-zA-Z0-9_-]{2,}\s*(?:దగ్గర|పక్కన|ప్రాంతం|near|around))|(?:విజయవాడ|అమరావతి|vijayawada|amaravati)/i;
const ACRES_REGEX =
  /(\d+(?:\.\d+)?|ఒక|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|ఏడు|ఎనిమిది|తొమ్మిది|పది|అర)\s*(?:ఎకరాలు|ఎకరాల|ఎకరా|ఎకరం|సెంట్లు|acres?)/i;
const TIMING_REGEX =
  /(ఈరోజు|ఈ రోజు|నిన్న రాత్రి|నిన్న|మొన్న రాత్రి|మొన్న|గత 2-3 రోజుల్లో|గత వారం|వారం క్రితం|రోజుల క్రితం|ఒక నెల క్రితం|నెల క్రితం|ఇటీవల|ఖచ్చితంగా గుర్తులేదు|yesterday|today|last week)/i;

function getLocationOptionsForRegion(slangId) {
  if (slangId === 'rayalaseema') {
    return [
      'అనంతపురం / ధర్మవరం ప్రాంతం',
      'కర్నూలు / నంద్యాల ప్రాంతం',
      'కడప / చిత్తూరు ప్రాంతం',
      'ఇతర ప్రాంతం',
    ];
  }
  if (slangId === 'uttarandhra') {
    return [
      'శ్రీకాకుళం / పాలకొండ ప్రాంతం',
      'విజయనగరం గ్రామీణ ప్రాంతం',
      'అనకాపల్లి / విశాఖ గ్రామీణ ప్రాంతం',
      'ఇతర ప్రాంతం',
    ];
  }
  if (slangId === 'telangana') {
    return [
      'వరంగల్ / హనుమకొండ ప్రాంతం',
      'నల్గొండ / సూర్యాపేట ప్రాంతం',
      'నిజామాబాద్ / కరీంనగర్ ప్రాంతం',
      'ఇతర ప్రాంతం',
    ];
  }
  return [
    'విజయవాడ దగ్గర గన్నవరం',
    'విజయవాడ గ్రామీణ ప్రాంతం',
    'అమరావతి ప్రాంతం',
    'ఇతర ప్రాంతం',
  ];
}

export function extractCompensationState(turns, slangId) {
  const state = {
    location: null,
    vagueLocation: null,
    needsCustomLocation: false,
    crop: null,
    needsCustomCrop: false,
    acres: null,
    needsCustomAcres: false,
    damageExtent: null,
    damageDate: null,
    insurance: null,
    additionalInfoTopic: null,
  };

  for (let i = 0; i < turns.length; i += 1) {
    const turn = turns[i];
    const raw = (turn.question || '').trim();
    if (!raw) continue;
    const prevAssistantAnswer = i > 0 ? turns[i - 1]?.answer || '' : '';
    const normalized = normalizeRegionalExpressions(raw, slangId);

    // 1. Location
    const matchedChip = KNOWN_LOCATION_CHIPS.find((c) => raw.includes(c));
    const exactMatch = raw.match(EXACT_LOCATION_REGEX);
    if (matchedChip) {
      state.location = matchedChip;
      state.needsCustomLocation = false;
      state.vagueLocation = null;
    } else if (raw === 'ఇతర ప్రాంతం') {
      state.needsCustomLocation = true;
    } else if (exactMatch) {
      state.location = exactMatch[0]
        .replace(/మండలంలో$/, 'మండలం')
        .replace(/గ్రామంలో$/, 'గ్రామం')
        .trim();
      state.needsCustomLocation = false;
      state.vagueLocation = null;
    } else if (
      state.needsCustomLocation ||
      prevAssistantAnswer.includes('మీ గ్రామం లేదా మండలం పేరు చెప్పండి') ||
      prevAssistantAnswer.includes('ఏ ప్రాంతంలో ఉంటారు')
    ) {
      if (!VAGUE_AREA_REGEX.test(raw) || raw.includes('ప్రాంతం')) {
        state.location = raw;
        state.needsCustomLocation = false;
        state.vagueLocation = null;
      } else {
        state.vagueLocation = raw;
      }
    } else if (!state.location && VAGUE_AREA_REGEX.test(raw)) {
      state.vagueLocation = raw;
    }

    // 2. Crop
    if (raw === 'ఇతర పంట') {
      state.needsCustomCrop = true;
    } else {
      const foundCrop = findBestProfile(normalized, CROP_PROFILES);
      if (foundCrop) {
        state.crop = foundCrop;
        state.needsCustomCrop = false;
      } else if (
        state.needsCustomCrop ||
        prevAssistantAnswer.includes('ఏ పంట దెబ్బతింది')
      ) {
        state.crop = { id: 'custom', label: raw };
        state.needsCustomCrop = false;
      }
    }

    // 3. Acres
    if (raw === 'వేరే విస్తీర్ణం') {
      state.needsCustomAcres = true;
    } else if (raw === '5 ఎకరాలు లేదా అంతకంటే ఎక్కువ') {
      state.acres = raw;
      state.needsCustomAcres = false;
    } else {
      const acresMatch = raw.match(ACRES_REGEX);
      if (acresMatch) {
        state.acres = acresMatch[0].trim();
        state.needsCustomAcres = false;
      } else if (
        state.needsCustomAcres &&
        /\d/.test(raw)
      ) {
        state.acres = raw;
        state.needsCustomAcres = false;
      }
    }

    // 4. Damage extent (explicit phrases so emotional opening still allows extent selection)
    if (
      /(మొత్తం పంట నాశనమైంది|మొత్తం పంట దెబ్బతింది|పూర్తి పంట దెబ్బతింది)/i.test(raw)
    ) {
      state.damageExtent = 'మొత్తం పంట నాశనమైంది';
    } else if (/(కొంత భాగం మాత్రమే దెబ్బతింది|పాక్షికంగా|సగం|కొంత భాగం)/i.test(raw)) {
      state.damageExtent = 'కొంత భాగం మాత్రమే దెబ్బతింది';
    } else if (/(పంట నీటిలో మునిగిపోయింది|నీటిలో మునిగి)/i.test(raw)) {
      state.damageExtent = 'పంట నీటిలో మునిగిపోయింది';
    } else if (/(ఇంకా నష్టం ఎంత జరిగిందో తెలియదు)/i.test(raw)) {
      state.damageExtent = 'నష్టం అంచనా ఇంకా తెలియదు';
    }

    // 5. Damage date
    const timingMatch = raw.match(TIMING_REGEX);
    if (timingMatch) {
      state.damageDate = timingMatch[0].trim();
    }

    // 6. Crop insurance
    const askedInsurance = prevAssistantAnswer.includes('బీమా చేయించారా');
    if (askedInsurance || /(బీమా|ఇన్సూరెన్స్|insurance)/i.test(raw)) {
      if (/(అవును|ఉంది|చేయించాను|yes)/i.test(raw)) {
        state.insurance = 'అవును';
      } else if (/(లేదు|చేయించలేదు|no)/i.test(raw)) {
        state.insurance = 'లేదు';
      } else if (/(తెలియదు|గుర్తులేదు|unknown)/i.test(raw)) {
        state.insurance = 'తెలియదు';
      }
    }
  }

  return state;
}

function handleCompletionOption(raw, activeSummary, links, slangId) {
  const cleaned = raw.trim();

  if (cleaned === 'అవును, మరింత సమాచారం కావాలి') {
    const text =
      'సరే అండీ. మీకు ఇంకా ఏ విషయం గురించి తెలుసుకోవాలనుకుంటున్నారో చెప్పండి లేదా కింద ఒక అంశాన్ని ఎంచుకోండి.';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText: 'సరే అండీ.\nమీకు ఇంకా ఏ సమాచారం కావాలో చెప్పండి.',
      speakingStyle: SPEECH_STYLES.FRIENDLY,
      options: [
        'అవసరమైన పత్రాలు ఏమిటి?',
        'ప్రభుత్వ వెబ్సైట్లు చూపించండి',
        'అధికారిని ఏమి అడగాలి?',
        'లేదు, ధన్యవాదాలు',
      ],
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === 'ప్రభుత్వ వెబ్సైట్లు చూపించండి') {
    const text =
      'అధికారిక ప్రభుత్వ వెబ్సైట్ల వివరాలు కింద ఇచ్చాను. ప్రతి వెబ్సైట్‌లో ఏమి చూడవచ్చో కూడా అక్కడే ఉంది.\n\n' +
      'ఈ విషయంపై ఇంకా ఏమైనా సహాయం కావాలా?';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText:
        'అధికారిక వెబ్సైట్ల వివరాలు తెరపై ఇచ్చాను.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: ['అవును, మరింత సమాచారం కావాలి', 'లేదు, ధన్యవాదాలు'],
      links,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === 'అవసరమైన పత్రాలు ఏమిటి?') {
    const text =
      'రైతు సేవా కేంద్రం (RSK) లేదా వ్యవసాయ అధికారిని కలిసేటప్పుడు సాధారణంగా ఈ పత్రాలు సిద్ధంగా ఉంచుకోవాలి:\n' +
      '1. ఆధార్ కార్డు మరియు బ్యాంక్ పాస్‌బుక్\n' +
      '2. పట్టాదారు పాస్‌బుక్ / భూమి రికార్డులు\n' +
      '3. ఈ-క్రాప్ (e-Crop) నమోదు వివరాలు మరియు పొలం ఫోటోలు\n\n' +
      'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText:
        'ఆధార్, బ్యాంక్ పాస్‌బుక్, భూమి రికార్డులు మరియు పొలం ఫోటోలు సిద్ధంగా ఉంచుకోండి.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: COMPLETION_OPTIONS,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === 'అధికారిని ఏమి అడగాలి?') {
    const text =
      'మీరు రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారిని ఈ ప్రశ్నలు అడగవచ్చు:\n' +
      '1. నా పంట ఈ-క్రాప్ (e-Crop)లో సరిగ్గా నమోదై ఉందా?\n' +
      '2. నా పొలంలో నష్ట అంచనా పరిశీలన ఎప్పుడు జరుగుతుంది?\n' +
      '3. ప్రస్తుత ప్రభుత్వ మార్గదర్శకాల ప్రకారం నాకు ఏ సహాయానికి అర్హత ఉంది?\n\n' +
      'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText:
        'ఈ-క్రాప్ నమోదు మరియు పొలం పరిశీలన ఎప్పుడు ఉంటుందో అధికారిని అడగండి.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: COMPLETION_OPTIONS,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === 'లేదు, ధన్యవాదాలు') {
    const text = 'సరే. మీ సంభాషణను నోట్స్లో భద్రపరచుకోవాలనుకుంటున్నారా?';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText: 'సరే!\nమీ సంభాషణను నోట్స్లో భద్రపరచుకోవాలనుకుంటున్నారా?',
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: SAVE_TO_NOTES_OPTIONS,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === 'నోట్స్లో సేవ్ చేయండి') {
    const text = 'మీ సంభాషణ నోట్స్లో విజయవంతంగా సేవ్ అయింది.';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText:
        'సరే! మీ సంభాషణను నోట్స్లో భద్రపరిచాను.\nఇంకా ఏమైనా సహాయం కావాలంటే ఎప్పుడైనా అడగండి.',
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: [],
      links: [],
      isConversationComplete: true,
      shouldSaveToNotes: true,
    };
  }

  if (cleaned === 'అవసరం లేదు') {
    const text =
      'సరే అండీ! మీకు ఎప్పుడైనా సహాయం కావాలంటే మళ్లీ మాట్లాడండి. ధన్యవాదాలు.';
    return {
      text: formatTextInSlang(text, slangId),
      voiceText:
        'సరే అండీ! మళ్లీ సహాయం కావాలంటే ఎప్పుడైనా మాట్లాడండి.\nధన్యవాదాలు!',
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: [],
      links: [],
      isConversationComplete: true,
      shouldSaveToNotes: false,
    };
  }

  return null;
}

function buildCompensationTurn(
  farmerMessage,
  conversationHistory,
  slangId,
  hasDiseaseSecondary
) {
  const turns = [...conversationHistory, { question: farmerMessage }];
  const state = extractCompensationState(turns, slangId);

  const collectedSummary = {
    crop: state.crop?.label || '',
    location: state.location || '',
    acres: state.acres || '',
    damageExtent: state.damageExtent || '',
    damageDate: state.damageDate || '',
    insurance: state.insurance || '',
  };

  // Check if user selected one of the completion/post-guidance options
  const completionResult = handleCompletionOption(
    farmerMessage,
    collectedSummary,
    OFFICIAL_COMPENSATION_LINKS,
    slangId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel: state.crop?.label || 'పంట నష్టపరిహారం',
      collectedSummary,
    };
  }

  const cropText = state.crop ? `${state.crop.label} ` : '';
  const cropLabel = state.crop?.label || 'పంట నష్టపరిహారం';

  // Dynamic Question 1: Location
  if (!state.location) {
    if (state.needsCustomLocation) {
      const msg = 'దయచేసి మీ ఖచ్చితమైన గ్రామం లేదా మండలం పేరు చెప్పండి లేదా టైప్ చేయండి.';
      return {
        text: formatTextInSlang(msg, slangId),
        voiceText: msg,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }

    const intro =
      turns.length === 1
        ? `అయ్యో! మీ ${cropText}పంట దెబ్బతిందా? బాధగా ఉంది.\nసరే, మీకు ఏమైనా ప్రభుత్వ సహాయం అందే అవకాశం ఉందో చూద్దాం.\n\n`
        : 'సరే, మీ ఖచ్చితమైన ప్రాంతాన్ని ఎంచుకోండి.\n\n';
    const question = 'మీరు ఏ ప్రాంతంలో ఉంటారు?';
    const full = `${intro}${question}`;

    return {
      text: formatTextInSlang(full, slangId),
      voiceText:
        turns.length === 1
          ? `అయ్యో! మీ ${cropText}పంట దెబ్బతిందా? బాధగా ఉంది.\nసరే, మీకు ఏమైనా ప్రభుత్వ సహాయం అందే అవకాశం ఉందో చూద్దాం.\nమీరు ఏ ప్రాంతంలో ఉంటారు?`
          : 'ఒక విషయం చెప్పండి.\nమీరు ఏ ప్రాంతంలో ఉంటారు?',
      speakingStyle:
        turns.length === 1 ? SPEECH_STYLES.EMPATHETIC : SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: getLocationOptionsForRegion(slangId),
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Dynamic Question 2: Crop (if still unknown)
  if (!state.crop) {
    if (state.needsCustomCrop) {
      const msg = 'దయచేసి దెబ్బతిన్న పంట పేరు చెప్పండి లేదా టైప్ చేయండి.';
      return {
        text: formatTextInSlang(msg, slangId),
        voiceText: msg,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }
    const msg = 'సరే. ఏ పంట దెబ్బతింది?';
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: 'సరే.\nఏ పంట దెబ్బతింది?',
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: ['వరి', 'మిర్చి', 'పత్తి', 'మొక్కజొన్న', 'వేరుశనగ', 'ఇతర పంట'],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Dynamic Question 3: Affected Acres
  if (!state.acres) {
    if (state.needsCustomAcres) {
      const msg = 'దయచేసి మీ పంట ఎంత ఎకరాల్లో దెబ్బతిందో చెప్పండి లేదా టైప్ చేయండి.';
      return {
        text: formatTextInSlang(msg, slangId),
        voiceText: msg,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }
    const msg = `సరే, ${state.location}.\nమీ ${cropText}పంట ఎంత విస్తీర్ణంలో దెబ్బతింది?`;
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: [
        '1 ఎకరం',
        '2 ఎకరాలు',
        '3 ఎకరాలు',
        '5 ఎకరాలు లేదా అంతకంటే ఎక్కువ',
        'వేరే విస్తీర్ణం',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Dynamic Question 4: Damage Extent
  if (!state.damageExtent) {
    const msg = `సరే, ${state.acres}.\nపంట ఎంతవరకు దెబ్బతింది?`;
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: [
        'మొత్తం పంట నాశనమైంది',
        'కొంత భాగం మాత్రమే దెబ్బతింది',
        'పంట నీటిలో మునిగిపోయింది',
        'ఇంకా నష్టం ఎంత జరిగిందో తెలియదు',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Dynamic Question 5: Damage Date
  if (!state.damageDate) {
    const msg = 'అర్థమైంది.\nఈ నష్టం ఎప్పుడు జరిగింది?';
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: [
        'ఈరోజు',
        'నిన్న',
        'గత 2-3 రోజుల్లో',
        'గత వారం',
        'ఒక నెల క్రితం',
        'ఖచ్చితంగా గుర్తులేదు',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Dynamic Question 6: Crop Insurance
  if (!state.insurance) {
    const ack =
      state.acres && state.crop
        ? `మీ ${state.acres} ${state.crop.label} పంట నష్టం వివరాలు తీసుకున్నాను. ముందుగా మీ పంటకు బీమా ఉందో లేదో తెలుసుకుందాం.\n\n`
        : '';
    const msg = `${ack}మీ పంటకు బీమా చేయించారా?`;
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText:
        state.acres && state.crop
          ? `మీ ${state.acres} ${state.crop.label} పంట వివరాలు తీసుకున్నాను.\nమీ పంటకు బీమా చేయించారా?`
          : 'మీ పంటకు బీమా చేయించారా?',
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: ['అవును', 'లేదు', 'తెలియదు'],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // All key details collected -> Give specific next steps + official links + completion check
  const insuranceGuidance =
    state.insurance === 'అవును'
      ? 'మీకు పంట బీమా ఉన్నందున, బీమా సంస్థకు మరియు వ్యవసాయ అధికారికి వెంటనే సమాచారం ఇవ్వండి.'
      : state.insurance === 'తెలియదు'
        ? 'మీ పంటకు ఈ-క్రాప్ (e-Crop) లేదా బ్యాంక్ రుణం ద్వారా బీమా వర్తిస్తుందో లేదో రైతు సేవా కేంద్రంలో తనిఖీ చేయించుకోండి.'
        : 'బీమా లేకపోయినా, ప్రభుత్వ విపత్తు సహాయ నిబంధనల కింద పేరు నమోదు కోసం అధికారిని సంప్రదించండి.';

  const diseaseOffer = hasDiseaseSecondary
    ? '\n\nఅలాగే మీరు చెప్పిన ఆకుల మచ్చల గురించి విడిగా సలహా కావాలంటే, ఈ తర్వాత ఆకుల మచ్చల గురించి అడగండి.'
    : '';

  const text =
    `మీ ${state.location} ప్రాంతంలోని ${state.acres} ${state.crop.label} పంట నష్టం వివరాల ఆధారంగా మీరు వెంటనే చేయవలసినవి:\n\n` +
    '1. ఎక్కడికి వెళ్లాలి: మీ సమీప రైతు సేవా కేంద్రం (RSK), మండల వ్యవసాయ అధికారి (MAO) లేదా గ్రామ రెవెన్యూ అధికారి (VRO) వద్దకు వెళ్లండి.\n' +
    '2. అధికారిని ఏమి అడగాలి: "నా పంట ఈ-క్రాప్‌ (e-Crop)లో నమోదై ఉందా?", "క్షేత్ర స్థాయి నష్ట అంచనా ఎప్పుడు చేస్తారు?" అని అడగండి.\n' +
    `3. బీమా సమాచారం: ${insuranceGuidance}\n` +
    '4. తీసుకెళ్లాల్సిన పత్రాలు: ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, బ్యాంక్ పాస్‌బుక్ మరియు దెబ్బతిన్న పొలం ఫోటోలు.\n\n' +
    'గమనిక: నష్టపరిహారం మొత్తం మరియు అర్హత ప్రభుత్వ నిబంధనలు, అధికారిక పరిశీలనపై ఆధారపడి ఉంటాయి.' +
    diseaseOffer +
    '\n\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';

  const voiceText =
    `సరే! మీరు చెప్పిన వివరాల ఆధారంగా తదుపరి చేయాల్సిన పనులు తెరపై ఇచ్చాను.\n` +
    `వెంటనే సమీప రైతు సేవా కేంద్రాన్ని కలిసి, ఈ-క్రాప్ మరియు పొలం పరిశీలన గురించి అడగండి.\n` +
    'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';

  return {
    text: formatTextInSlang(text, slangId),
    voiceText,
    speakingStyle: SPEECH_STYLES.REASSURING,
    cropLabel,
    options: COMPLETION_OPTIONS,
    links: OFFICIAL_COMPENSATION_LINKS,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

function buildGovernmentSchemesTurn(farmerMessage, conversationHistory, slangId) {
  const turns = [...conversationHistory, { question: farmerMessage }];
  const normalized = normalizeRegionalExpressions(farmerMessage, slangId);
  const matchedCrop =
    findBestProfile(normalized, CROP_PROFILES) ||
    turns
      .map((t) =>
        findBestProfile(normalizeRegionalExpressions(t.question || '', slangId), CROP_PROFILES)
      )
      .find(Boolean);

  const collectedSummary = { crop: matchedCrop?.label || 'ప్రభుత్వ పథకాలు' };

  const completionResult = handleCompletionOption(
    farmerMessage,
    collectedSummary,
    OFFICIAL_COMPENSATION_LINKS,
    slangId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel: matchedCrop?.label ? `${matchedCrop.label} పథకాలు` : 'ప్రభుత్వ పథకాలు',
      collectedSummary,
    };
  }

  const SCHEME_TYPES = [
    'విత్తన సబ్సిడీ',
    'పంట బీమా',
    'ఆర్థిక సహాయ పథకం',
    'యంత్ర పరికరాల సబ్సిడీ',
  ];

  const selectedSchemeType = turns
    .map((t) => SCHEME_TYPES.find((s) => (t.question || '').includes(s)))
    .find(Boolean);

  if (!selectedSchemeType) {
    const cropPrefix = matchedCrop ? `${matchedCrop.label} పంటకు సంబంధించి ` : '';
    const msg = `${cropPrefix}మీరు ఏ ప్రభుత్వ పథకం లేదా సబ్సిడీ గురించి తెలుసుకోవాలనుకుంటున్నారు?`;
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: matchedCrop?.label ? `${matchedCrop.label} పథకాలు` : 'ప్రభుత్వ పథకాలు',
      options: SCHEME_TYPES,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  const regionMeta = getSlangMeta(slangId);
  const text =
    `${selectedSchemeType} వివరాలు ప్రస్తుత ప్రభుత్వ ఉత్తర్వులు మరియు జిల్లా నిబంధనలపై ఆధారపడి ఉంటాయి. నేను ఖచ్చితమైన సబ్సిడీ శాతం లేదా గడువు తేదీలను ముందే చెప్పలేను.\n\n` +
    'మీరు చేయవలసినవి:\n' +
    `1. మీ ${regionMeta.stateLabel} పరిధిలోని సమీప రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారిని సంప్రదించండి.\n` +
    '2. ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, బ్యాంక్ పాస్‌బుక్ మరియు ఈ-క్రాప్ (e-Crop) వివరాలు సిద్ధంగా ఉంచుకోండి.\n' +
    '3. ప్రస్తుతం దరఖాస్తులు ఎప్పుడు, ఎలా స్వీకరిస్తున్నారో అధికారి వద్ద నిర్ధారించుకోండి.\n\n' +
    'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';

  const voiceText =
    `${selectedSchemeType} వివరాలు ప్రస్తుత ప్రభుత్వ నిబంధనలపై ఆధారపడి ఉంటాయి.\nసరైన సమాచారం కోసం సమీప రైతు సేవా కేంద్రాన్ని సంప్రదించండి.\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?`;

  return {
    text: formatTextInSlang(text, slangId),
    voiceText,
    speakingStyle: SPEECH_STYLES.REASSURING,
    cropLabel: matchedCrop?.label ? `${matchedCrop.label} పథకాలు` : 'ప్రభుత్వ పథకాలు',
    options: COMPLETION_OPTIONS,
    links: OFFICIAL_COMPENSATION_LINKS,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

function buildCropDiseaseTurn(farmerMessage, conversationHistory, slangId) {
  const turns = [...conversationHistory, { question: farmerMessage }];
  const diseaseTurns = turns.filter(
    (t) => !t.intent || t.intent === INTENTS.CROP_DISEASE
  );

  let matchedCrop = null;
  let matchedSymptom = null;
  let leafSpread = null;
  let fieldCondition = null;

  for (const t of diseaseTurns) {
    const q = (t.question || '').trim();
    const norm = normalizeRegionalExpressions(q, slangId);
    const c = findBestProfile(norm, CROP_PROFILES);
    const s = findBestProfile(norm, SYMPTOM_PROFILES);
    if (c) matchedCrop = c;
    if (s) matchedSymptom = s;

    if (/(కింది ఆకులపై|పై చిగుర్ల|మొత్తం మొక్కపై|ఆకులు ముడుచుకుంటున్నాయి)/i.test(q)) {
      leafSpread = q;
    }
    if (/(నేల తడిగా|నేల ఎండిపోయి|చిన్న పురుగులు|తెలియదు)/i.test(q)) {
      fieldCondition = q;
    }
  }

  const collectedSummary = {
    crop: matchedCrop?.label || '',
    symptom: matchedSymptom?.label || '',
    spread: leafSpread || '',
    fieldCondition: fieldCondition || '',
  };

  const cropLabel = matchedCrop?.label || 'పంట సమస్య';
  const cropSearchName = matchedCrop?.label || 'పంట';
  const diseaseLinks = [
    {
      title: `${cropSearchName} సమస్యపై వీడియో చూడండి (YouTube తెలుగు)`,
      description: 'ఇలాంటి లక్షణాలను గుర్తించి సురక్షితంగా జాగ్రత్తలు తీసుకోవడం ఎలాగో చూడండి.',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${cropSearchName} ${matchedSymptom?.label || 'సస్యరక్షణ'} తెలుగు`
      )}`,
      type: 'video',
    },
    ...OFFICIAL_AGRI_LINKS,
  ];

  const completionResult = handleCompletionOption(
    farmerMessage,
    collectedSummary,
    diseaseLinks,
    slangId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel,
      collectedSummary,
    };
  }

  if (!matchedCrop) {
    const msg =
      'మీ పంట సమస్య గురించి అర్థమైంది. మరింత సరైన సలహా ఇవ్వడానికి దయచేసి మీ పంట పేరు చెప్పండి.';
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      cropLabel,
      options: ['వరి', 'మిర్చి', 'పత్తి', 'మొక్కజొన్న', 'వేరుశనగ'],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!matchedSymptom) {
    const msg = `${matchedCrop.label} పంటలో మీకు ఏ మార్పు కనిపిస్తోంది?`;
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      cropLabel,
      options: [
        'ఆకులు పసుపుగా మారుతున్నాయి',
        'ఆకులపై మచ్చలు ఉన్నాయి',
        'మొక్క వాడిపోతోంది / ఎండిపోతోంది',
        'పురుగులు కనిపిస్తున్నాయి',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Turn 1 with crop + symptom: short acknowledgement + one follow-up question
  if (!leafSpread) {
    const msg =
      `అలానా? మీ ${matchedCrop.label} పంటలో ${matchedSymptom.label} కనిపిస్తున్నాయా?\n` +
      'ఒక చిన్న విషయం చెప్పండి. ఇది ఎక్కువగా మొక్కలో ఎక్కడ కనిపిస్తోంది?';
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: [
        'కింది ఆకులపై',
        'పై చిగుర్ల ఆకులపై',
        'మొత్తం మొక్కపై',
        'ఆకులు ముడుచుకుంటున్నాయి',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!fieldCondition) {
    const msg = 'అర్థమైంది.\nపొలంలో నేల పరిస్థితి మరియు ఆకుల అడుగు భాగం ఎలా ఉంది?';
    return {
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: [
        'నేల తడిగా / నీరు నిల్వ ఉంది',
        'నేల బాగా ఎండిపోయి ఉంది',
        'ఆకుల కింద చిన్న పురుగులు ఉన్నాయి',
        'తెలియదు',
      ],
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Final cautious safe guidance + links + completion prompt
  const text =
    `మీ ${matchedCrop.label} పంట వివరాల ఆధారంగా (${matchedSymptom.label}, ${leafSpread}, ${fieldCondition}) ప్రాథమిక జాగ్రత్తలు:\n\n` +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే బయటకు పంపండి; నేల ఎండిపోయి ఉంటే ఉదయం లేదా సాయంత్రం తేలికపాటి తడి ఇవ్వండి.\n' +
    '2. తీవ్రంగా దెబ్బతిన్న ఆకులను వేరు చేసి పొలం బయట పడేయండి మరియు కలుపు శుభ్రం చేయండి.\n' +
    '3. ఖచ్చితమైన నిర్ధారణ మరియు సురక్షిత మందు/ఎరువు మోతాదు కోసం సమీప రైతు సేవా కేంద్రం (RSK) లేదా స్థానిక వ్యవసాయ అధికారికి ఆకును చూపించండి.\n\n' +
    'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';

  const voiceText =
    `సరే అండీ. పొలంలో నీటి నిల్వ లేకుండా చూసి, దెబ్బతిన్న ఆకులను వేరు చేయండి.\n` +
    'ఖచ్చితమైన మందు మోతాదు కోసం సమీప రైతు సేవా కేంద్రంలో ఆకును చూపించడం మంచిది.\n' +
    'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?';

  return {
    text: formatTextInSlang(text, slangId),
    voiceText,
    speakingStyle: SPEECH_STYLES.CAUTIOUS,
    cropLabel,
    options: COMPLETION_OPTIONS,
    links: diseaseLinks,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

/**
 * Generates interactive multi-turn agricultural advice, suggested answer chips,
 * concise spoken Telugu text, official links, and structured summary for Notes.
 */
export function getAgriculturalAdviceWithMeta(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  const cleaned = (farmerMessage || '').trim();
  const normalized = normalizeRegionalExpressions(cleaned, slangId);
  const { primaryIntent, secondaryIntents } = classifyAgriculturalIntent(
    normalized,
    conversationHistory
  );

  if (!cleaned) {
    const msg =
      'దయచేసి మీ పంట సమస్య లేదా మీకు కావలసిన సమాచారాన్ని తెలుగులో చెప్పండి.';
    return {
      intent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      text: formatTextInSlang(msg, slangId),
      voiceText: msg,
      cropLabel: 'సాధారణ సలహా',
      options: [],
      links: [],
      collectedSummary: {},
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (primaryIntent === INTENTS.CROP_LOSS_COMPENSATION) {
    const result = buildCompensationTurn(
      cleaned,
      conversationHistory,
      slangId,
      secondaryIntents.includes(INTENTS.CROP_DISEASE)
    );
    return {
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    };
  }

  if (primaryIntent === INTENTS.GOVERNMENT_SCHEMES) {
    const result = buildGovernmentSchemesTurn(
      cleaned,
      conversationHistory,
      slangId
    );
    return {
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    };
  }

  if (primaryIntent === INTENTS.CROP_DISEASE) {
    const result = buildCropDiseaseTurn(cleaned, conversationHistory, slangId);
    return {
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    };
  }

  // GENERAL_AGRICULTURE completion or starter guidance
  const completionResult = handleCompletionOption(
    cleaned,
    {},
    OFFICIAL_AGRI_LINKS,
    slangId
  );
  if (completionResult) {
    return {
      intent: primaryIntent,
      secondaryIntents,
      cropLabel: 'సాధారణ వ్యవసాయం',
      collectedSummary: {},
      ...completionResult,
    };
  }

  const starterMsg =
    'నమస్కారం! నేను రైతు మిత్రను.\nమీ పంట గురించి ఏమైనా సందేహం ఉందా? చెప్పండి, కలిసి చూద్దాం.';
  return {
    intent: primaryIntent,
    secondaryIntents,
    text: formatTextInSlang(starterMsg, slangId),
    voiceText: starterMsg,
    speakingStyle: SPEECH_STYLES.FRIENDLY,
    cropLabel: 'రైతు మిత్ర',
    options: [
      'పంట ఆకులు / పురుగుల సమస్య',
      'వర్షం వల్ల పంట నష్టం / నష్టపరిహారం',
      'ప్రభుత్వ సబ్సిడీలు / పథకాలు',
    ],
    links: [],
    collectedSummary: {},
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

export function getAgriculturalAdvice(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  return getAgriculturalAdviceWithMeta(farmerMessage, conversationHistory, slangId)
    .text;
}

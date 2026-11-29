/**
 * Agricultural Intent Classification for Rythu Mitra.
 * Classifies farmer queries into:
 * - CROP_LOSS_COMPENSATION
 * - GOVERNMENT_SCHEMES
 * - CROP_DISEASE
 * - GENERAL_AGRICULTURE
 */

export const INTENTS = {
  CROP_LOSS_COMPENSATION: 'CROP_LOSS_COMPENSATION',
  GOVERNMENT_SCHEMES: 'GOVERNMENT_SCHEMES',
  CROP_DISEASE: 'CROP_DISEASE',
  GENERAL_AGRICULTURE: 'GENERAL_AGRICULTURE',
};

const LOSS_DISASTER_KEYWORDS = [
  'నష్టపరిహారం',
  'పరిహారం',
  'పంట నష్టం',
  'పంట నాశనం',
  'నాశనం',
  'దెబ్బతింది',
  'దెబ్బతిన్నాయి',
  'వరద',
  'వరదల్లో',
  'వరదల',
  'మునిగిపోయింది',
  'మునిగిపోయాయి',
  'ముంపు',
  'తుఫాను',
  'తుపాను',
  'వడగళ్ల',
  'వడగళ్లు',
  'కరువు',
  'భారీ వర్ష',
  'వర్షాల వల్ల',
  'వర్షం వల్ల',
  'కొట్టుకుపోయి',
  'పంట బీమా',
  'బీమా',
  'ఇన్సూరెన్స్',
  'ఇన్పుట్ సబ్సిడీ',
  'ఆర్థిక నష్టం',
  'ప్రభుత్వం ఏమైనా సహాయం',
  'సహాయం చేస్తుందా',
  'crop loss',
  'compensation',
  'flood',
  'cyclone',
  'drought',
  'heavy rain',
  'insurance',
  'relief',
];

const SCHEME_KEYWORDS = [
  'ప్రభుత్వ సబ్సిడీ',
  'సబ్సిడీలు',
  'సబ్సిడీ',
  'పథకాలు',
  'పథకం',
  'అన్నదాత సుఖీభవ',
  'రైతు భరోసా',
  'పీఎం కిసాన్',
  'pm kisan',
  'అర్హత',
  'పత్రాలు',
  'డాక్యుమెంట్లు',
  'దరఖాస్తు',
  'అప్లై',
  'రుణమాఫీ',
  'పంట రుణం',
  'విత్తన సబ్సిడీ',
  'ప్రభుత్వ సహాయం',
  'ప్రభుత్వ పథకం',
  'subsidy',
  'subsidies',
  'scheme',
  'schemes',
  'eligibility',
  'documents',
];

const DISEASE_PEST_KEYWORDS = [
  'మచ్చలు',
  'మచ్చ',
  'పసుపు',
  'వాడిపో',
  'వాడు',
  'ఎండిపోతున్నాయి',
  'ఎండిపో',
  'ఎండు',
  'పురుగులు',
  'పురుగు',
  'దోమపోటు',
  'దోమ పోటు',
  'సుడిదోమ',
  'దోమ',
  'తామర',
  'నల్లి',
  'ముడత',
  'ముడుచు',
  'అగ్గి తెగులు',
  'అగ్గి',
  'తుప్పు',
  'బూడిద',
  'తెగులు',
  'కుళ్ళు',
  'కుళ్లిపో',
  'ఎదుగుదల తక్కువ',
  'పెరగడం లేదు',
  'సరిగా పెరగ',
  'రసం పీల్చు',
  'రసం పీల్చే',
  'కత్తెర',
  'గులాబీ',
  'yellow',
  'spots',
  'spot',
  'wilting',
  'wilt',
  'drying',
  'pest',
  'insects',
  'worms',
  'disease',
  'poor growth',
];

const GENERAL_AGRI_KEYWORDS = [
  'విత్తనాలు',
  'విత్తనం',
  'సాగు',
  'దుక్కి',
  'నాట్లు',
  'నారు',
  'ఎరువు',
  'ఎరువులు',
  'నీరు',
  'నీళ్లు',
  'తడి',
  'కోత',
  'దిగుబడి',
  'పంట కాలం',
  'irrigation',
  'fertilizer',
  'seeds',
  'sowing',
  'cultivation',
];

// Signals that look like a short reply or option click in an ongoing dialog
const COMPENSATION_CONTINUATION_SIGNALS = [
  'మండలం',
  'గ్రామం',
  'ఊరు',
  'దగ్గర',
  'పక్కన',
  'ఉంటాను',
  'మాది',
  'ఎకర',
  'సెంట',
  'విస్తీర్ణం',
  'పూర్తిగా',
  'మొత్తం పంట',
  'పాక్షికంగా',
  'కొంత భాగం',
  'మునిగిపోయింది',
  'సగం',
  'కొంత',
  'నిన్న',
  'మొన్న',
  'ఈరోజు',
  'ఈ రోజు',
  'వారం',
  'రోజుల్లో',
  'రోజుల',
  'నెల',
  'రాత్రి',
  'గుర్తులేదు',
  'అవును',
  'లేదు',
  'తెలియదు',
  'ఇతర ప్రాంతం',
  'ఇతర పంట',
  'విజయవాడ',
  'గుంటూరు',
  'అమరావతి',
  'గన్నవరం',
  'కృష్ణా',
  'గోదావరి',
  'రాయలసీమ',
  'అనంతపురం',
  'కర్నూలు',
  'కడప',
  'తిరుపతి',
  'విశాఖ',
  'మరింత సమాచారం',
  'ప్రభుత్వ వెబ్సైట్లు',
  'ధన్యవాదాలు',
  'నోట్స్లో సేవ్',
  'అవసరం లేదు',
];

function collectMatches(text, keywords) {
  const hits = [];
  for (const kw of keywords) {
    if (text.includes(kw.toLowerCase())) {
      hits.push(kw);
    }
  }
  return hits;
}

/**
 * Determines primary intent and optional secondary intents using priority rules:
 * 1. Crop damage due to rain/flood/cyclone/drought or compensation -> CROP_LOSS_COMPENSATION
 * 2. Welfare schemes/subsidies/eligibility/documents -> GOVERNMENT_SCHEMES
 * 3. Disease/pest/leaf symptoms -> CROP_DISEASE
 * 4. Active compensation multi-turn continuation (location, acres, extent, date) -> CROP_LOSS_COMPENSATION
 * 5. Otherwise -> GENERAL_AGRICULTURE
 */
export function classifyAgriculturalIntent(
  normalizedMessage,
  conversationHistory = []
) {
  const text = (normalizedMessage || '').trim().toLowerCase();
  if (!text) {
    return {
      primaryIntent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      matchedSignals: [],
    };
  }

  const lossHits = collectMatches(text, LOSS_DISASTER_KEYWORDS);
  const schemeHits = collectMatches(text, SCHEME_KEYWORDS);
  const diseaseHits = collectMatches(text, DISEASE_PEST_KEYWORDS);
  const generalHits = collectMatches(text, GENERAL_AGRI_KEYWORDS);

  const hasLoss = lossHits.length > 0;
  const hasScheme = schemeHits.length > 0;
  const hasDisease = diseaseHits.length > 0;

  // Priority Rule: crop loss / disaster / compensation supersedes disease diagnosis
  if (hasLoss) {
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);
    if (hasScheme) secondary.push(INTENTS.GOVERNMENT_SCHEMES);

    return {
      primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
      secondaryIntents: secondary,
      matchedSignals: lossHits,
    };
  }

  if (hasScheme) {
    const secondary = hasDisease ? [INTENTS.CROP_DISEASE] : [];
    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: secondary,
      matchedSignals: schemeHits,
    };
  }

  // Check if user is answering a follow-up inside an ongoing CROP_LOSS_COMPENSATION or GOVERNMENT_SCHEMES session
  const lastTurn = conversationHistory[conversationHistory.length - 1];
  const wasInCompensationFlow =
    lastTurn?.intent === INTENTS.CROP_LOSS_COMPENSATION;
  const wasInSchemesFlow = lastTurn?.intent === INTENTS.GOVERNMENT_SCHEMES;

  // Also check if user clicked a completion/follow-up chip from any flow
  const isCompletionOption =
    text.includes('మరింత సమాచారం') ||
    text.includes('ప్రభుత్వ వెబ్సైట్లు') ||
    text.includes('ధన్యవాదాలు') ||
    text.includes('నోట్స్లో సేవ్') ||
    text.includes('అవసరం లేదు');

  if (isCompletionOption && lastTurn?.intent) {
    return {
      primaryIntent: lastTurn.intent,
      secondaryIntents: [],
      matchedSignals: ['completion-option'],
    };
  }

  if (wasInCompensationFlow && !hasDisease) {
    const hasContinuationSignal =
      COMPENSATION_CONTINUATION_SIGNALS.some((kw) => text.includes(kw)) ||
      /\d/.test(text);

    if (hasContinuationSignal || text.split(/\s+/).length <= 10) {
      return {
        primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
        secondaryIntents: [],
        matchedSignals: ['compensation-followup'],
      };
    }
  }

  if (wasInSchemesFlow && !hasDisease) {
    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: [],
      matchedSignals: ['schemes-followup'],
    };
  }

  const wasInDiseaseFlow = lastTurn?.intent === INTENTS.CROP_DISEASE;
  const DISEASE_FOLLOWUP_SIGNALS = [
    'కింది ఆకులపై',
    'పై చిగుర్ల',
    'మొత్తం మొక్కపై',
    'నేల తడిగా',
    'నేల ఎండిపోయి',
    'తెలియదు',
    'అవును',
    'లేదు',
  ];

  if (
    wasInDiseaseFlow &&
    (hasDisease || DISEASE_FOLLOWUP_SIGNALS.some((kw) => text.includes(kw)))
  ) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: diseaseHits.length > 0 ? diseaseHits : ['disease-followup'],
    };
  }

  if (hasDisease) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: diseaseHits,
    };
  }

  return {
    primaryIntent: INTENTS.GENERAL_AGRICULTURE,
    secondaryIntents: [],
    matchedSignals: generalHits,
  };
}

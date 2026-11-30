/**
 * Multilingual Agricultural Intent Classification for Rythu Mitra.
 * Supports English (`en`), Telugu (`te`), Tamil (`ta`), Kannada (`kn`), and Malayalam (`ml`)
 * through one unified classifier and priority rule:
 * 1. CROP_LOSS_COMPENSATION (rain/flood/cyclone/drought/compensation/insurance)
 * 2. GOVERNMENT_SCHEMES (subsidy/welfare schemes/eligibility/documents)
 * 3. CROP_DISEASE (leaf spots/yellowing/wilting/pests/stunted growth)
 * 4. Active multi-turn compensation continuation
 * 5. GENERAL_AGRICULTURE
 */

export const INTENTS = {
  CROP_LOSS_COMPENSATION: 'CROP_LOSS_COMPENSATION',
  GOVERNMENT_SCHEMES: 'GOVERNMENT_SCHEMES',
  CROP_DISEASE: 'CROP_DISEASE',
  GENERAL_AGRICULTURE: 'GENERAL_AGRICULTURE',
};

const LOSS_DISASTER_KEYWORDS = [
  // English
  'crop loss',
  'compensation',
  'flood',
  'flooded',
  'submerged',
  'cyclone',
  'drought',
  'heavy rain',
  'rain damaged',
  'completely damaged',
  'crop damage',
  'insurance',
  'relief',
  'input subsidy',
  'crop insurance',
  // Telugu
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
  // Tamil
  'கனமழை',
  'கனமழையால்',
  'சேதமடைந்து',
  'சேதம்',
  'பயிர் சேதம்',
  'பயிர் இழப்பு',
  'இழப்பீடு',
  'நிவாரணம்',
  'வெள்ளம்',
  'நீரில் மூழ்கி',
  'புயல்',
  'வறட்சி',
  'பயிர் காப்பீடு',
  'காப்பீடு',
  'அரசு உதவி',
  // Kannada
  'ಭಾರಿ ಮಳೆ',
  'ಮಳೆಯಿಂದ',
  'ಹಾನಿಯಾಗಿದೆ',
  'ಬೆಳೆ ಹಾನಿ',
  'ಬೆಳೆ ನಷ್ಟ',
  'ಪರಿಹಾರ',
  'ಬೆಳೆ ಪರಿಹಾರ',
  'ನೆರೆ',
  'ಪ್ರವಾಹ',
  'ಬರಗಾಲ',
  'ಚಂಡಮಾರುತ',
  'ಬೆಳೆ ವಿಮೆ',
  'ವಿಮೆ',
  // Malayalam
  'കനത്ത മഴ',
  'മഴ കാരണം',
  'നശിച്ചുപോയി',
  'നശിച്ചു',
  'വിളനാശം',
  'നഷ്ടപരിഹാരം',
  'വെള്ളപ്പൊക്കം',
  'വെള്ളം കയറി',
  'വരൾച്ച',
  'ചുഴലിക്കാറ്റ്',
  'വിള ഇൻഷുറൻസ്',
  'ഇൻഷുറൻസ്',
  'ദുരിതാശ്വാസം',
];

const SCHEME_KEYWORDS = [
  // English
  'subsidy',
  'subsidies',
  'scheme',
  'schemes',
  'welfare',
  'eligibility',
  'documents',
  'pm kisan',
  'apply for scheme',
  // Telugu
  'ప్రభుత్వ సబ్సిడీ',
  'సబ్సిడీలు',
  'సబ్సిడీ',
  'పథకాలు',
  'పథకం',
  'అన్నదాత సుఖీభవ',
  'రైతు భరోసా',
  'పీఎం కిసాన్',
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
  // Tamil
  'திட்டம்',
  'திட்டங்கள்',
  'மானியம்',
  'விதை மானியம்',
  'தகுதி',
  'ஆவணங்கள்',
  'விண்ணப்பம்',
  'அரசு திட்டம்',
  // Kannada
  'ಯೋಜನೆ',
  'ಯೋಜನೆಗಳು',
  'ಸಬ್ಸಿಡಿ',
  'ರೈತ ಸಿರಿ',
  'ಅರ್ಹತೆ',
  'ದಾಖಲೆಗಳು',
  'ಅರ್ಜಿ',
  'ಬೀಜ ಸಬ್ಸಿಡಿ',
  'ಸರ್ಕಾರಿ ಯೋಜನೆ',
  // Malayalam
  'പദ്ധതി',
  'പദ്ധതികൾ',
  'സബ്സിഡി',
  'ആനുകൂല്യം',
  'അർഹത',
  'രേഖകൾ',
  'അപേക്ഷ',
  'സർക്കാർ പദ്ധതി',
  'കർഷക ക്ഷേമ',
];

const DISEASE_PEST_KEYWORDS = [
  // English
  'yellow',
  'yellowing',
  'spots',
  'spot',
  'wilting',
  'wilt',
  'drying',
  'dry',
  'pest',
  'pests',
  'insects',
  'worms',
  'disease',
  'blight',
  'curl',
  'curling',
  'thrips',
  'mites',
  'poor growth',
  'stunted',
  'leaves',
  // Telugu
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
  // Tamil
  'மஞ்சள்',
  'புள்ளி',
  'புள்ளிகள்',
  'வாடுகிறது',
  'வாடி',
  'காய்ந்து',
  'பூச்சி',
  'பூச்சிகள்',
  'புழு',
  'நோய்',
  'இலை சுருட்டல்',
  'சுருட்டல்',
  'வளர்ச்சி இல்லை',
  'அழுகல்',
  // Kannada
  'ಹಳದಿ',
  'ಚುಕ್ಕೆ',
  'ಚುಕ್ಕೆಗಳು',
  'ಬಾಡುತ್ತಿದೆ',
  'ಒಣಗುತ್ತಿದೆ',
  'ಕೀಟ',
  'ಹುಳ',
  'ರೋಗ',
  'ಎಲೆ ಮುದುಡುವಿಕೆ',
  'ಬೆಳವಣಿಗೆ ಕಡಿಮೆ',
  'ಕೊಳೆ ರೋಗ',
  // Malayalam
  'മഞ്ഞനിറം',
  'മഞ്ഞ',
  'പുള്ളി',
  'പുള്ളികൾ',
  'വാടുന്നു',
  'ഉണങ്ങുന്നു',
  'കീടം',
  'കീടബാധ',
  'പുഴു',
  'രോഗം',
  'ഇല ചുരുളൽ',
  'വളർച്ച കുറവ്',
  'അഴുകൽ',
];

const GENERAL_AGRI_KEYWORDS = [
  'seeds',
  'sowing',
  'cultivation',
  'irrigation',
  'fertilizer',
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
  'விதை',
  'உரம்',
  'பாசனம்',
  'சாகுபடி',
  'ಬೀಜ',
  'ಗೊಬ್ಬರ',
  'ನೀರಾವರಿ',
  'ಕೃಷಿ',
  'വിത്ത്',
  'വളം',
  'ജലസേചനം',
  'കൃഷി',
];

const COMPENSATION_CONTINUATION_SIGNALS = [
  // English
  'acre',
  'acres',
  'village',
  'mandal',
  'taluk',
  'block',
  'district',
  'area',
  'yesterday',
  'today',
  'last week',
  'more information',
  'official websites',
  'no, thank you',
  'save conversation to notes',
  // Telugu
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
  'నిన్న',
  'మొన్న',
  'ఈరోజు',
  'ఈ రోజు',
  'వారం',
  'రోజుల్లో',
  'నెల',
  'అవును',
  'లేదు',
  'తెలియదు',
  'ఇతర ప్రాంతం',
  'ఇతర పంట',
  'మరింత సమాచారం',
  'ప్రభుత్వ వెబ్సైట్లు',
  'ధన్యవాదాలు',
  'నోట్స్లో సేవ్',
  'అవసరం లేదు',
  // Tamil
  'ஏக்கர்',
  'கிராமம்',
  'வட்டம்',
  'மாவட்டம்',
  'பகுதி',
  'முழுமையாக',
  'பகுதியளவு',
  'நேற்று',
  'இன்று',
  'கடந்த வாரம்',
  'ஆம்',
  'இல்லை',
  'தெரியாது',
  'நன்றி',
  'சேமி',
  // Kannada
  'ಎಕರೆ',
  'ಗ್ರಾಮ',
  'ತಾಲ್ಲೂಕು',
  'ಜಿಲ್ಲೆ',
  'ಪ್ರದೇಶ',
  'ಸಂಪೂರ್ಣ',
  'ಭಾಗಶಃ',
  'ನಿನ್ನೆ',
  'ಇಂದು',
  'ಕಳೆದ ವಾರ',
  'ಹೌದು',
  'ಇಲ್ಲ',
  'ಗೊತ್ತಿಲ್ಲ',
  'ಧನ್ಯವಾದ',
  'ಉಳಿಸಿ',
  // Malayalam
  'ഏക്കർ',
  'ഗ്രാമം',
  'താലൂക്ക്',
  'ജില്ല',
  'പ്രദേശം',
  'പൂർണ്ണമായി',
  'ഭാഗികമായി',
  'ഇന്നലെ',
  'ഇന്ന്',
  'കഴിഞ്ഞ ആഴ്ച',
  'അതെ',
  'ഇല്ല',
  'അറിയില്ല',
  'നന്ദി',
  'സേവ്',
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
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);

    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: secondary,
      matchedSignals: schemeHits,
    };
  }

  if (hasDisease) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: diseaseHits,
    };
  }

  const hasOngoingCompensation = conversationHistory.some(
    (turn) => turn.intent === INTENTS.CROP_LOSS_COMPENSATION
  );
  const hasOngoingSchemes = conversationHistory.some(
    (turn) => turn.intent === INTENTS.GOVERNMENT_SCHEMES
  );
  const hasOngoingDisease = conversationHistory.some(
    (turn) => turn.intent === INTENTS.CROP_DISEASE
  );

  const continuationHits = collectMatches(text, COMPENSATION_CONTINUATION_SIGNALS);

  if (generalHits.length > 0 && continuationHits.length === 0) {
    return {
      primaryIntent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      matchedSignals: generalHits,
    };
  }

  if (
    hasOngoingCompensation &&
    (continuationHits.length > 0 || text.length <= 60)
  ) {
    return {
      primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
      secondaryIntents: [],
      matchedSignals:
        continuationHits.length > 0 ? continuationHits : ['conversation-continuation'],
    };
  }

  if (hasOngoingSchemes && text.length <= 60) {
    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: [],
      matchedSignals: ['scheme-continuation'],
    };
  }

  if (hasOngoingDisease && text.length <= 60) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: ['disease-continuation'],
    };
  }

  return {
    primaryIntent: INTENTS.GENERAL_AGRICULTURE,
    secondaryIntents: [],
    matchedSignals: generalHits,
  };
}

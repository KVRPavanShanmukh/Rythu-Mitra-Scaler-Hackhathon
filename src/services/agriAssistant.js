import {
  formatTextInSlang,
  normalizeRegionalExpressions,
} from '../utils/teluguSlang.js';

/**
 * Telugu Agricultural Assistant Engine for Rural Andhra Pradesh Farmers.
 *
 * SAFETY POLICY (Decision 6):
 * - Does NOT recommend unverified pesticide names, chemical dosages,
 *   or exact fertilizer quantities.
 * - Specific chemical/fertilizer dosages from earlier drafts were removed
 *   and flagged for review until verified against official ANGRAU/ICAR advisories.
 * - Never presents a diagnosis as confirmed based solely on a brief voice description;
 *   always advises inspection by a qualified local Agricultural Officer / RSK.
 */

const CROP_PROFILES = [
  {
    id: 'paddy',
    label: 'వరి',
    keywords: [
      'వరి',
      'వడ్లు',
      'వరిచేను',
      'వరిపైరు',
      'వరినారు',
      'నారుమడి',
      'పైరు',
      'ధాన్యం',
      'paddy',
      'rice',
    ],
  },
  {
    id: 'chilli',
    label: 'మిర్చి',
    keywords: [
      'మిర్చి',
      'మిరప',
      'మిరపకాయ',
      'మిరపతోట',
      'మిరపపంట',
      'chilli',
      'chili',
      'mirchi',
    ],
  },
  {
    id: 'cotton',
    label: 'పత్తి',
    keywords: ['పత్తి', 'పత్తిచేను', 'పత్తిపంట', 'కాయలు', 'cotton'],
  },
  {
    id: 'groundnut',
    label: 'వేరుశనగ',
    keywords: [
      'వేరుశనగ',
      'వేరు శనగ',
      'వేరుశెనగ',
      'శనగ',
      'చెనక్కాయ',
      'పల్లీ',
      'groundnut',
      'peanut',
    ],
  },
  {
    id: 'maize',
    label: 'మొక్కజొన్న',
    keywords: ['మొక్కజొన్న', 'మొక్క జొన్న', 'జొన్న', 'maize', 'corn'],
  },
  {
    id: 'tomato',
    label: 'టమాటా',
    keywords: [
      'టమాటా',
      'టమోటా',
      'టమాటో',
      'టమోటో',
      'వంకాయ',
      'బెండ',
      'కూరగాయ',
      'tomato',
      'brinjal',
    ],
  },
  {
    id: 'banana',
    label: 'అరటి',
    keywords: ['అరటి', 'అరటితోట', 'banana'],
  },
  {
    id: 'turmeric',
    label: 'పసుపు పంట',
    keywords: ['పసుపు తోట', 'పసుపు పంట', 'దుంప', 'turmeric'],
  },
  {
    id: 'pulses',
    label: 'మినుము / కంది',
    keywords: ['మినుము', 'మినుములు', 'పెసర', 'కంది', 'కందులు', 'శనగలు', 'pulses'],
  },
];

const SYMPTOM_PROFILES = [
  {
    id: 'spots-blight',
    keywords: [
      'మచ్చ',
      'మచ్చలు',
      'అగ్గి',
      'తుప్పు',
      'బూడిద',
      'తెల్ల బూజు',
      'నల్ల మచ్చ',
      'పసుపు రంగు మచ్చ',
      'spot',
      'blight',
      'rust',
      'mildew',
    ],
  },
  {
    id: 'yellowing',
    keywords: [
      'పసుపు రంగులోకి',
      'పసుపు',
      'పచ్చ',
      'పండుబార',
      'ఎర్రబడ',
      'రంగు మార',
      'yellow',
      'pale',
    ],
  },
  {
    id: 'stunted-growth',
    keywords: [
      'ఎదుగుదల తక్కువ',
      'పెరగడం లేదు',
      'సరిగా పెరగ',
      'ఎదగట్లే',
      'ఎదుగుదల',
      'బలం లే',
      'బలహీన',
      'stunted',
      'growth',
    ],
  },
  {
    id: 'curl-thrips',
    keywords: [
      'ముడత',
      'ముడుచు',
      'చుట్టు',
      'తామర',
      'నల్లి',
      'బొబ్బర',
      'తెల్లదోమ',
      'పేనుబంక',
      'curl',
      'thrips',
      'mites',
    ],
  },
  {
    id: 'hopper-sucking',
    keywords: [
      'దోమ',
      'దోమపోటు',
      'సుడిదోమ',
      'తెల్ల దోమ',
      'పచ్చ దోమ',
      'రసం పీల్చు',
      'రసం',
      'bph',
      'hopper',
      'whitefly',
    ],
  },
  {
    id: 'borer-worm',
    keywords: [
      'పురుగు',
      'పురుగులు',
      'కత్తెర',
      'లద్దె',
      'గులాబీ',
      'కాండం తొలుచు',
      'కాయ తొలుచు',
      'పచ్చ పురుగు',
      'రంద్రాలు',
      'తింటున్నాయి',
      'కొరుకు',
      'worm',
      'borer',
      'caterpillar',
    ],
  },
  {
    id: 'wilt-rot',
    keywords: [
      'వాడు',
      'వాడిపో',
      'ఎండు',
      'ఎండిపో',
      'కుళ్ళు',
      'కుళ్లిపో',
      'వేరు',
      'చచ్చిపో',
      'wilt',
      'rot',
      'drying',
    ],
  },
  {
    id: 'flower-drop',
    keywords: [
      'పూత',
      'పిందె',
      'రాలి',
      'రాలుతు',
      'కాయ రావట్లే',
      'దిగుబడి',
      'flower',
      'drop',
    ],
  },
  {
    id: 'water-fertilizer',
    keywords: [
      'నీరు',
      'నీళ్లు',
      'తడి',
      'వర్షం',
      'ముంపు',
      'ఎరువు',
      'బలం',
      'water',
      'fertilizer',
    ],
  },
];

const SAFETY_CONSULT_SUFFIX =
  'గమనిక: మాట ద్వారా చెప్పిన వివరాలతో ఖచ్చితమైన నిర్ధారణ చేయలేము. ఏదైనా రసాయన మందు లేదా ఎరువు వాడే ముందు సమీప రైతు సేవా కేంద్రం (RSK) లేదా స్థానిక వ్యవసాయ అధికారికి మొక్కను చూపించి సరైన మోతాదు తెలుసుకోండి.';

// REVIEW NOTE: Specific urea/zinc/potash/sulfur/boron/neem-ml dosages intentionally omitted
// until verified against official ANGRAU / ICAR advisories.
const SPECIFIC_GUIDANCE = {
  'paddy+yellowing':
    'వరి ఆకులు పసుపు రంగులోకి మారడం పోషక లోపం, పొలంలో ఎక్కువ రోజులు నీరు నిల్వ ఉండటం లేదా వేరు సమస్యల లక్షణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే కొంత నీటిని బయటకు పంపి, పొలానికి ఆరుతడి ఇవ్వండి.\n' +
    '2. పొలం గట్లపై కలుపు లేకుండా శుభ్రం చేయండి మరియు మొక్కల వేర్లను పరిశీలించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'paddy+hopper-sucking':
    'వరిలో దోమ పోటు లేదా రసం పీల్చే పురుగుల లక్షణాలు కనిపించే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ లేకుండా కొంత నీటిని బయటకు పంపి ఆరనివ్వండి.\n' +
    '2. పైరులో గాలి, వెలుతురు తగిలేలా కాలిబాటలు తీసుకోండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'paddy+borer-worm':
    'వరి పంటలో పురుగుల ఆశ్రయం (కాండం తొలుచు లేదా ఆకు చుట్టు పురుగు వంటివి) ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఎండిన మొవ్వులను మరియు పురుగు పట్టిన ఆకులను తీసి పొలం బయట నాశనం చేయండి.\n' +
    '2. పొలం గట్లపై ఉన్న కలుపు మొక్కలను శుభ్రంగా తొలగించండి.\n' +
    '3. పొలంలో పురుగుల ఉధృతిని గమనించడానికి లింగాకర్షక బుట్టల వినియోగం గురించి అధికారిని అడగండి.\n' +
    `4. ${SAFETY_CONSULT_SUFFIX}`,

  'paddy+spots-blight':
    'వరిలో ఆకులపై మచ్చలు వాతావరణ తేమ, శిలీంధ్ర తెగులు లేదా పోషక అసమతుల్యత వల్ల వచ్చే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి మరియు నత్రజని ఎరువులు అధికంగా వేయకండి.\n' +
    '2. బాగా దెబ్బతిన్న ఆకులను గమనించి పక్క పొలాలకు వ్యాపించకుండా జాగ్రత్త తీసుకోండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'chilli+curl-thrips':
    'మిర్చిలో ఆకులు ముడుచుకుపోవడం తామర పురుగులు, నల్లి లేదా తెల్లదోమ వంటి రసం పీల్చే పురుగుల వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో పురుగులను గమనించడానికి పసుపు మరియు నీలి రంగు జిగురు అట్టలు అమర్చవచ్చు.\n' +
    '2. ఆకుల కింది భాగాన్ని జాగ్రత్తగా పరిశీలించండి మరియు తీవ్రంగా దెబ్బతిన్న మొక్కలను వేరు చేయండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'chilli+spots-blight':
    'మిర్చి ఆకుల మీద పసుపు రంగు మచ్చలు రావడం ఆకు మచ్చ తెగులు, వైరస్ లేదా పోషక లోపం వంటి సమస్యల లక్షణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఎక్కువ మచ్చలు ఉన్న ఆకులను ఏరి పొలం బయట పడేయండి; చేతులు శుభ్రంగా కడుక్కోండి.\n' +
    '2. మొక్కలపై నీరు నిల్వ లేకుండా ఉదయం వేళలో మాత్రమే పొలానికి తగినంత నీరు ఇవ్వండి.\n' +
    '3. పొలంలో రసం పీల్చే పురుగులు ఉన్నాయో లేదో ఆకుల వెనుక భాగం చూడండి.\n' +
    `4. ${SAFETY_CONSULT_SUFFIX}`,

  'chilli+flower-drop':
    'మిర్చిలో పూత రాలిపోవడం వాతావరణ వేడి, నేలలో తేమ తగ్గడం లేదా పోషక లోపం వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. నేలలో తేమ తగ్గకుండా సాయంత్రం వేళ తేలికపాటి నీరు ఇవ్వండి.\n' +
    '2. పూత దశలో పురుగుల ఉనికిని గమనించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'cotton+borer-worm':
    'పత్తిలో కాయ పురుగు లేదా ఆకు తినే పురుగుల లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. దెబ్బతిన్న గుడ్డి పూలు మరియు పురుగు పట్టిన కాయలను ఏరి పొలం బయట నాశనం చేయండి.\n' +
    '2. పొలం చుట్టూ కలుపు మొక్కలు లేకుండా శుభ్రం చేయండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'cotton+wilt-rot':
    'పత్తి ఆకులు ఎండిపోవడం నేలలో తేమ లోపం, ఎక్కువ నీరు నిల్వ ఉండటం లేదా వేరు వాడు తెగులు వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపేలా కాలువలు సరిచేయండి.\n' +
    '2. నేల ఎండిపోయి ఉంటే ఉదయం లేదా సాయంత్రం తేలికపాటి తడి ఇవ్వండి.\n' +
    '3. ఎండిపోతున్న మొక్క వేరు భాగాన్ని కత్తిరించి పరిశీలించి వ్యవసాయ అధికారికి చూపించండి.\n' +
    `4. ${SAFETY_CONSULT_SUFFIX}`,

  'cotton+hopper-sucking':
    'పత్తిలో రసం పీల్చే పురుగుల లక్షణాలు కనిపించే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో పసుపు రంగు జిగురు అట్టలు కట్టి పురుగుల ఉనికిని గమనించండి.\n' +
    '2. పొలం గట్లపై ఉన్న కలుపు మొక్కలను శుభ్రంగా తొలగించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'groundnut+stunted-growth':
    'వేరుశనగ పంట సరిగా పెరగకపోవడం నేలలో తేమ సమస్య, వేరు పురుగులు, వేరు కుళ్ళు లేదా పోషక లోపం వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి మరియు కలుపు మొక్కలను తొలగించండి.\n' +
    '2. ఒక బలహీనమైన మొక్కను వేర్లతో సహా తీసి వేర్లపై కుళ్ళు లేదా పురుగులు ఉన్నాయో పరిశీలించండి.\n' +
    '3. భూసార పరీక్ష ఆధారంగా మాత్రమే పోషకాలు వేయండి.\n' +
    `4. ${SAFETY_CONSULT_SUFFIX}`,

  'groundnut+spots-blight':
    'వేరుశనగలో ఆకు మచ్చ లేదా తుప్పు తెగులు లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా కాలువలు సరిచేయండి.\n' +
    '2. తెగులు సోకిన ఆకులను గమనించి పంట మార్పిడి మరియు శుభ్రత పాటించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'maize+yellowing':
    'మొక్కజొన్న ఆకులు పసుపు రంగులోకి మారడం పోషక లోపం, నీటి నిల్వ లేదా వేరు సమస్య వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపండి.\n' +
    '2. కలుపు మొక్కలు పోషకాలను లాగేయకుండా కలుపు నియంత్రణ చేయండి.\n' +
    '3. భూసార పరీక్ష లేదా స్థానిక వ్యవసాయ అధికారి సూచన మేరకు మాత్రమే ఎరువులు వేయండి.\n' +
    `4. ${SAFETY_CONSULT_SUFFIX}`,

  'maize+borer-worm':
    'మొక్కజొన్నలో కత్తెర పురుగు లేదా కాండం తొలుచు పురుగు లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్క సుడిని మరియు ఆకులపై రంధ్రాలను గమనించండి.\n' +
    '2. పొలంలో కలుపు లేకుండా శుభ్రంగా ఉంచండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'tomato+curl-thrips':
    'టమాటాలో ఆకు ముడత రసం పీల్చే పురుగులు లేదా వైరస్ వ్యాప్తి వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో పసుపు రంగు జిగురు అట్టలు కట్టి తెల్లదోమను గమనించండి.\n' +
    '2. వైరస్ లక్షణాలు ఎక్కువగా ఉన్న మొక్కలను పొలం బయట వేరు చేయండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'tomato+wilt-rot':
    'టమాటా మరియు కూరగాయ పంటల్లో వాడు తెగులు లేదా వేరు కుళ్ళు భూమిలో ఎక్కువ తేమ వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్కల మొదళ్ల దగ్గర నీరు నిల్వ లేకుండా మట్టిని ఎగదోయండి.\n' +
    '2. ఉదయం లేదా సాయంత్రం మాత్రమే అవసరమైన మేరకు నీరు పెట్టండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,
};

const CROP_ONLY_GUIDANCE = {
  paddy:
    'మీరు వరి పంట గురించి అడిగారు. వరిలో ఆకుల రంగు మారడం, మచ్చలు, దోమ పోటు లేదా పురుగుల సమస్యలు కనిపించవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీటి స్థాయి సరిగ్గా ఉండేలా చూసి, అవసరం లేని నీటిని బయటకు పంపండి.\n' +
    '2. వరిలో ఆకుల రంగు, మచ్చలు లేదా పురుగు ఉనికిని వివరంగా చెప్పండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  chilli:
    'మీరు మిర్చి పంట గురించి అడిగారు. మిర్చిలో ఆకు ముడత, మచ్చలు మరియు పూత రాలడం వంటి సమస్యలు తరచుగా వస్తాయి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఆకుల అడుగు భాగాన్ని పరిశీలించి రసం పీల్చే పురుగులు ఉన్నాయో చూడండి.\n' +
    '2. పొలంలో నీరు నిల్వ లేకుండా ఉదయం వేళ మాత్రమే తడి ఇవ్వండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  cotton:
    'మీరు పత్తి పంట గురించి అడిగారు. పత్తిలో రసం పీల్చే పురుగులు, కాయ పురుగు లేదా ఆకులు ఎండిపోవడం వంటివి గమనించాలి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలం గట్లపై కలుపు లేకుండా శుభ్రం చేయండి.\n' +
    '2. పత్తి ఆకులు, పూత లేదా కాయలపై ఏ మార్పు ఉందో వివరంగా చెప్పండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  groundnut:
    'మీరు వేరుశనగ పంట గురించి అడిగారు. వేరుశనగలో ఆకు మచ్చలు, పెరుగుదల తగ్గడం లేదా వేరు కుళ్ళు గమనించాలి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ లేకుండా చూడండి.\n' +
    '2. మొక్కల వేర్లను మరియు ఆకుల మచ్చలను పరిశీలించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  maize:
    'మీరు మొక్కజొన్న పంట గురించి అడిగారు. మొక్కజొన్నలో ఆకులు పసుపుగా మారడం మరియు సుడి పురుగు లక్షణాలు గమనించాలి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్క సుడిని పరిశీలించి ఆకుల రంగు మరియు రంధ్రాలను చూడండి.\n' +
    `2. ${SAFETY_CONSULT_SUFFIX}`,

  tomato:
    'మీరు టమాటా మరియు కూరగాయ పంట గురించి అడిగారు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. తెగులు లేదా పురుగు సోకిన ఆకులు మరియు కాయలను వెంటనే వేరు చేయండి.\n' +
    '2. మొక్కల మొదళ్ల వద్ద నీరు నిల్వ ఉండకుండా చూడండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,
};

const SYMPTOM_ONLY_GUIDANCE = {
  yellowing:
    'ఆకులు పసుపు రంగులోకి మారడం పోషక లోపం, ఎక్కువ నీరు నిల్వ ఉండటం లేదా వేరు సమస్య లక్షణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపండి.\n' +
    '2. భూసార పరీక్ష మరియు పంట పేరు ఆధారంగా సరైన పోషకాలు తెలుసుకోండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'stunted-growth':
    'పంట సరిగా పెరగకపోవడం నేల తేమ అసమతుల్యత, వేరు సమస్య లేదా పోషక లోపం వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూసి కలుపు మొక్కలు తొలగించండి.\n' +
    '2. బలహీనమైన మొక్క వేరు భాగాన్ని పరిశీలించి అధికారికి చూపించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'curl-thrips':
    'ఆకులు ముడుచుకుపోవడం తామర పురుగులు, నల్లి లేదా తెల్లదోమ వంటి వాటి వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఆకుల అడుగు భాగాన్ని పరిశీలించండి మరియు పసుపు/నీలి జిగురు అట్టలు వాడవచ్చు.\n' +
    `2. ${SAFETY_CONSULT_SUFFIX}`,

  'hopper-sucking':
    'రసం పీల్చే పురుగులు లేదా దోమ ఆశిస్తే మొక్కల ఆకులు బలహీనపడవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు ఎక్కువగా నిల్వ లేకుండా చూసి గాలి తగిలేలా చేయండి.\n' +
    `2. ${SAFETY_CONSULT_SUFFIX}`,

  'borer-worm':
    'పంటలో పురుగుల ఉనికి కనిపిస్తున్నట్లు అర్థమైంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పురుగు పట్టిన ఆకులు, పూలు మరియు కాయలను ఏరి పొలం బయట నాశనం చేయండి.\n' +
    '2. పొలం గట్లపై కలుపు మొక్కలు లేకుండా శుభ్రం చేయండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'spots-blight':
    'ఆకులపై మచ్చలు వాతావరణ తేమ లేదా శిలీంధ్ర/బాక్టీరియా తెగుళ్ల లక్షణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మచ్చలు ఎక్కువగా ఉన్న ఆకులను కోసి పొలం బయట పడేయండి.\n' +
    '2. ఉదయం లేదా సాయంత్రం మాత్రమే నీరు పెట్టండి; ఆకులపై నీరు నిల్వ ఉండకుండా చూడండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'wilt-rot':
    'మొక్కలు వాడిపోవడం లేదా ఎండిపోవడం వేరు కుళ్ళు లేదా నీటి ఎద్దడి వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపేలా కాలువలు తీయండి.\n' +
    '2. ఎండిన మొక్కల వేర్లను పరిశీలించి సమీప వ్యవసాయ అధికారికి చూపించండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,

  'flower-drop':
    'పూత మరియు పిందె రాలడానికి వేడి, నీటి హెచ్చుతగ్గులు లేదా పోషక లోపం కారణమవుతాయి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. నేలలో తేమ తగ్గకుండా సాయంత్రం వేళ తేలికపాటి నీరు ఇవ్వండి.\n' +
    `2. ${SAFETY_CONSULT_SUFFIX}`,

  'water-fertilizer':
    'పంట ఆరోగ్యంగా ఎదగడానికి నీరు మరియు ఎరువులను సరైన సమయంలో తగిన విధంగా ఇవ్వడం ముఖ్యం.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఎండ తీవ్రంగా ఉన్న మధ్యాహ్నం కాకుండా ఉదయం లేదా సాయంత్రం మాత్రమే నీరు పెట్టండి.\n' +
    '2. భూసార పరీక్ష మరియు స్థానిక వ్యవసాయ అధికారి సూచనతో మాత్రమే ఎరువులు వాడండి.\n' +
    `3. ${SAFETY_CONSULT_SUFFIX}`,
};

const GREETING_KEYWORDS = [
  'నమస్తే',
  'నమస్కారం',
  'హలో',
  'బాగున్నారా',
  'సహాయం',
  'hello',
  'hi',
  'namaste',
  'help',
];

const GREETING_RESPONSE =
  'నమస్కారం రైతన్నా! నేను మీ రైతు మిత్రను.\n\n' +
  'మీ పొలంలో వరి, మిర్చి, పత్తి, వేరుశనగ, మొక్కజొన్న లేదా టమాటా వంటి ఏ పంటలో సమస్య ఉన్నా తెలుగులో చెప్పండి. ప్రాథమిక సురక్షిత జాగ్రత్తలతో పాటు తదుపరి సూచనలు ఇస్తాను.';

const DEFAULT_TELUGU_RESPONSE =
  'మీరు చెప్పిన వివరాలు స్పష్టంగా లేనందున వెంటనే నిర్ధారణ చేయలేము. దయచేసి మీ పంట పేరు మరియు మొక్కపై కనిపిస్తున్న మార్పులను వివరంగా చెప్పండి.\n\n' +
  'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
  '1. పొలంలో నీరు ఎక్కువగా నిల్వ లేకుండా చూసుకోండి.\n' +
  `2. ${SAFETY_CONSULT_SUFFIX}`;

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

const SYMPTOM_VISUAL_QUERIES = {
  yellowing: 'ఆకులు పసుపు రంగు కారణాలు నివారణ',
  'stunted-growth': 'పంట పెరుగుదల లోపం యాజమాన్యం',
  'curl-thrips': 'ఆకు ముడత జిగురు అట్టలు నివారణ',
  'hopper-sucking': 'దోమ పోటు రసం పీల్చే పురుగుల యాజమాన్యం',
  'borer-worm': 'పురుగు నివారణ లింగాకర్షక బుట్టలు',
  'spots-blight': 'ఆకు మచ్చ తెగులు యాజమాన్యం',
  'wilt-rot': 'వాడు తెగులు వేరు కుళ్ళు యాజమాన్యం',
  'flower-drop': 'పూత పిందె రాలడం యాజమాన్యం',
  'water-fertilizer': 'నీరు ఎరువుల యాజమాన్యం',
};

function buildVisualReferenceLinks(matchedCrop, matchedSymptom) {
  const cropName = matchedCrop?.label || 'పంట';
  const symptomQuery = matchedSymptom
    ? SYMPTOM_VISUAL_QUERIES[matchedSymptom.id]
    : 'పంట సస్యరక్షణ యాజమాన్యం';

  const searchQuery = encodeURIComponent(`${cropName} ${symptomQuery} తెలుగు`);
  const trapQuery = encodeURIComponent(
    `${cropName} జిగురు అట్టలు లింగాకర్షక బుట్టలు వాడే విధానం తెలుగు`
  );

  return [
    {
      title: `${cropName} సమస్యపై వీడియో చూడండి (YouTube తెలుగు)`,
      url: `https://www.youtube.com/results?search_query=${searchQuery}`,
      type: 'video',
    },
    {
      title: 'జిగురు అట్టలు / లింగాకర్షక బుట్టలు ఎలా వాడాలి (YouTube)',
      url: `https://www.youtube.com/results?search_query=${trapQuery}`,
      type: 'video',
    },
    {
      title: 'తెలుగు వ్యవసాయ సమాచారం (Vikaspedia)',
      url: 'https://te.vikaspedia.in/agriculture/crop-production',
      type: 'guide',
    },
  ];
}

/**
 * Generates safe, regional-slang-adapted Telugu agricultural guidance + standard Telugu
 * voice text + free visual reference links.
 */
export function getAgriculturalAdviceWithMeta(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  const normalized = normalizeRegionalExpressions(farmerMessage, slangId);

  const finalize = (standardText, cropLabel, cropObj, symptomObj) => ({
    text: formatTextInSlang(standardText, slangId),
    voiceText: standardText,
    cropLabel,
    links: buildVisualReferenceLinks(cropObj, symptomObj),
  });

  if (!normalized) {
    return finalize(DEFAULT_TELUGU_RESPONSE, 'సాధారణ సలహా', null, null);
  }

  let matchedCrop = findBestProfile(normalized, CROP_PROFILES);
  const matchedSymptom = findBestProfile(normalized, SYMPTOM_PROFILES);

  if (!matchedCrop && matchedSymptom && conversationHistory.length > 0) {
    const recentEntries = conversationHistory.slice(-4).reverse();

    for (const prev of recentEntries) {
      const prevQuestion = prev.question || (prev.sender === 'farmer' ? prev.text : '');
      const prevNormalized = normalizeRegionalExpressions(prevQuestion, slangId);
      const prevCrop = findBestProfile(prevNormalized, CROP_PROFILES);
      if (prevCrop) {
        matchedCrop = prevCrop;
        break;
      }
    }
  }

  const cropLabel = matchedCrop?.label || 'సాధారణ సలహా';

  if (matchedCrop && matchedSymptom) {
    const exactKey = `${matchedCrop.id}+${matchedSymptom.id}`;
    if (SPECIFIC_GUIDANCE[exactKey]) {
      return finalize(
        SPECIFIC_GUIDANCE[exactKey],
        cropLabel,
        matchedCrop,
        matchedSymptom
      );
    }
    if (SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id]) {
      return finalize(
        `${matchedCrop.label} పంటలో మీరు చెప్పిన లక్షణాలకు సంబంధించిన ప్రాథమిక సలహా:\n\n${SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id]}`,
        cropLabel,
        matchedCrop,
        matchedSymptom
      );
    }
  }

  if (matchedCrop && CROP_ONLY_GUIDANCE[matchedCrop.id]) {
    return finalize(
      CROP_ONLY_GUIDANCE[matchedCrop.id],
      cropLabel,
      matchedCrop,
      matchedSymptom
    );
  }

  if (matchedSymptom && SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id]) {
    return finalize(
      SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id],
      cropLabel,
      matchedCrop,
      matchedSymptom
    );
  }

  const isGreeting = GREETING_KEYWORDS.some((kw) => normalized.includes(kw));
  if (isGreeting) {
    return finalize(GREETING_RESPONSE, 'రైతు మిత్ర', null, null);
  }

  return finalize(DEFAULT_TELUGU_RESPONSE, cropLabel, matchedCrop, matchedSymptom);
}

export function getAgriculturalAdvice(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  return getAgriculturalAdviceWithMeta(farmerMessage, conversationHistory, slangId)
    .text;
}

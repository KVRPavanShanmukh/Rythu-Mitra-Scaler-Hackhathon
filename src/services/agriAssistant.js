import {
  formatTextInSlang,
  getSlangMeta,
  normalizeRegionalExpressions,
} from '../utils/teluguSlang.js';
import {
  classifyAgriculturalIntent,
  INTENTS,
} from './intentClassifier.js';

export { INTENTS, classifyAgriculturalIntent };

/**
 * Local Agricultural Conversation Engine for Rythu Mitra (Rural Andhra Pradesh).
 *
 * SAFETY & SOURCE POLICY:
 * - Classifies intent BEFORE symptom diagnosis so crop-loss compensation and
 *   government scheme questions never fall into disease diagnosis.
 * - Never invents compensation amounts, subsidy percentages, deadlines, or guarantees.
 * - Never presents an uncertain disease diagnosis as confirmed or invents chemical dosages.
 * - Directs farmers to Rythu Seva Kendra (RSK), Agriculture Officers, and official
 *   ANGRAU / ICAR / Government portals for verification.
 */

const CROP_PROFILES = [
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
    keywords: [
      'వేరుశనగ',
      'వేరు శనగ',
      'శనగ',
      'చెనక్కాయ',
      'పల్లీ',
      'groundnut',
      'peanut',
    ],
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
];

const SYMPTOM_PROFILES = [
  {
    id: 'spots-blight',
    keywords: [
      'పసుపు మచ్చలు',
      'పసుపు మచ్చ',
      'పసుపు రంగు మచ్చలు',
      'మచ్చలు',
      'మచ్చ',
      'అగ్గి',
      'తుప్పు',
      'బూడిద',
      'తెల్ల బూజు',
      'నల్ల మచ్చ',
      'spots',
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
      'పసుపు అవుతున్నాయి',
      'పసుపు రంగు',
      'పసుపు',
      'పచ్చ',
      'పండుబార',
      'ఎర్రబడ',
      'రంగు మార',
      'yellowing',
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
      'poor growth',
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
      'రసం పీల్చే',
      'bph',
      'hopper',
      'whitefly',
    ],
  },
  {
    id: 'borer-worm',
    keywords: [
      'పురుగులు',
      'పురుగు',
      'కత్తెర',
      'లద్దె',
      'గులాబీ',
      'కాండం తొలుచు',
      'కాయ తొలుచు',
      'పచ్చ పురుగు',
      'రంద్రాలు',
      'తింటున్నాయి',
      'కొరుకు',
      'insects',
      'pest',
      'worm',
      'borer',
      'caterpillar',
    ],
  },
  {
    id: 'wilt-rot',
    keywords: [
      'వాడిపో',
      'వాడు',
      'ఎండిపోతున్నాయి',
      'ఎండిపో',
      'ఎండు',
      'కుళ్ళు',
      'కుళ్లిపో',
      'వేరు కుళ్ళు',
      'వేర్లు కుళ్ళి',
      'వేరు వాడు',
      'చచ్చిపో',
      'wilting',
      'wilt',
      'drying',
      'dry',
      'rot',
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
  'గమనిక: మీరు చెప్పిన వివరాల ఆధారంగా ఇది ఖచ్చితమైన నిర్ధారణ కాదు. ఏదైనా రసాయన మందు లేదా ఎరువు వేసే ముందు సమీప రైతు సేవా కేంద్రం (RSK) లేదా స్థానిక వ్యవసాయ అధికారికి మొక్కను చూపించి, ANGRAU / ICAR వంటి విశ్వసనీయ వ్యవసాయ సూచనల ప్రకారం మాత్రమే మోతాదు తెలుసుకోండి.';

const COMPENSATION_DISCLAIMER =
  'ముఖ్య గమనిక: నష్టపరిహారం లేదా బీమా సహాయం ఖచ్చితంగా వస్తుందని నేను హామీ ఇవ్వలేను. ఇది ప్రస్తుత ప్రభుత్వ నియమాలు, ఈ-క్రాప్ (e-Crop) నమోదు, పంట బీమా కవరేజ్ మరియు అధికారుల క్షేత్ర స్థాయి నష్ట అంచనాపై ఆధారపడి ఉంటుంది. దయచేసి సమీప రైతు సేవా కేంద్రం (RSK) మరియు వ్యవసాయ అధికారిని కలిసి అధికారికంగా నిర్ధారించుకోండి.';

const SPECIFIC_GUIDANCE = {
  'chilli+spots-blight':
    'మిర్చి ఆకుల మీద పసుపు మచ్చలు రావడానికి అనేక కారణాలు ఉండవచ్చు — ఉదాహరణకు ఆకు మచ్చ తెగులు, రసం పీల్చే పురుగుల వల్ల వచ్చే వైరస్ లక్షణాలు, లేదా పోషక లోపం.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మచ్చలు ఎక్కువగా ఉన్న ఆకులను మెల్లగా ఏరి పొలం బయట పడేయండి; తర్వాత చేతులు శుభ్రంగా కడుక్కోండి.\n' +
    '2. ఆకుల అడుగు భాగంలో చిన్న పురుగులు (తామర, తెల్లదోమ లేదా నల్లి) ఉన్నాయో లేదో చూడండి.\n' +
    '3. ఆకులపై ఎక్కువసేపు తేమ నిలవకుండా ఉదయం వేళలో మాత్రమే తగినంత నీరు ఇవ్వండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మచ్చలు కింది ఆకులపై ఉన్నాయా, పై చిగుర్లలో ఉన్నాయా? ఆకులు ముడుచుకుంటున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'chilli+yellowing':
    'మిర్చి ఆకులు పసుపు రంగులోకి మారడానికి పోషక లోపం, పొలంలో నీరు నిల్వ ఉండటం, వేరు సమస్య లేదా వైరస్ వంటి అనేక కారణాలు ఉండవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపి, వేర్లకు గాలి ఆడేలా చూడండి.\n' +
    '2. ఆకుల అడుగు భాగంలో రసం పీల్చే పురుగులు ఉన్నాయో గమనించండి.\n' +
    '3. ఒక బలహీనమైన మొక్క వేర్లను పరిశీలించి రంగు మారిందా చూడండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పసుపు రంగు మొత్తం మొక్కపై ఉందా, లేక కొత్త ఆకులపై మాత్రమే కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'chilli+curl-thrips':
    'మిర్చిలో ఆకులు ముడుచుకుపోవడానికి తామర పురుగులు, నల్లి, తెల్లదోమ లేదా వైరస్ వంటి వేర్వేరు కారణాలు ఉండవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పురుగుల ఉనికిని గమనించడానికి పొలంలో పసుపు మరియు నీలి రంగు జిగురు అట్టలు అమర్చవచ్చు.\n' +
    '2. ఆకుల కింది భాగాన్ని జాగ్రత్తగా పరిశీలించండి మరియు తీవ్రంగా దెబ్బతిన్న మొక్కలను వేరు చేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఆకులు పైకి ముడుచుకుంటున్నాయా, లేక కిందికి ముడుచుకుంటున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'chilli+wilt-rot':
    'మిర్చి మొక్కలు వాడిపోవడం లేదా ఆకులు ఎండిపోవడం నేలలో ఎక్కువ తేమ వల్ల వేరు కుళ్ళు, లేదా నీటి ఎద్దడి వంటి అనేక కారణాల వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్కల మొదళ్ల దగ్గర నీరు నిల్వ లేకుండా కాలువలు సరిచేయండి.\n' +
    '2. వాడిపోయిన మొక్క వేరు భాగాన్ని సమీప వ్యవసాయ అధికారికి చూపించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఇటీవల ఎక్కువ వర్షాలు పడ్డాయా, లేక నేల ఎండిపోయి ఉందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'chilli+borer-worm':
    'మిర్చిలో ఆకులు లేదా కాయలను కొరికే పురుగులు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పురుగు పట్టిన ఆకులు మరియు కాయలను ఏరి పొలం బయట నాశనం చేయండి.\n' +
    '2. పొలం గట్లపై కలుపు మొక్కలను శుభ్రం చేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పురుగులు ఆకులను తింటున్నాయా, లేక కాయలకు రంధ్రాలు చేస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'chilli+stunted-growth':
    'మిర్చి పంట సరిగా పెరగకపోవడానికి వేరు సమస్యలు, నేలలో తేమ అసమతుల్యత, పోషక లోపం లేదా రసం పీల్చే పురుగులు కారణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ లేకుండా చూసి కలుపు తొలగించండి.\n' +
    '2. మొక్క వేర్లను మరియు ఆకుల అడుగు భాగాన్ని పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మొక్క నాటి ఎన్ని రోజులైంది? ఆకుల రంగు ఎలా ఉంది?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+borer-worm':
    'వరి పంటకు పురుగులు పడుతుండటానికి కాండం తొలుచు పురుగు, ఆకు చుట్టు పురుగు లేదా సుడిదోమ వంటి అనేక రకాల పురుగులు కారణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఎండిన మొవ్వులను మరియు చుట్టుకున్న ఆకులను గమనించి తీవ్రంగా దెబ్బతిన్న వాటిని పొలం బయట వేయండి.\n' +
    '2. పొలం గట్లపై ఉన్న కలుపు మొక్కలను శుభ్రంగా తొలగించండి.\n' +
    '3. పొలంలో నీరు ఎక్కువ రోజులు నిల్వ ఉండకుండా అవసరం మేరకు ఆరుతడి పెట్టండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఆకులు చుట్టుకొని ఉన్నాయా, మొవ్వు ఎండిపోతుందా, లేక మొక్క మొదళ్ల దగ్గర దోమలు కనిపిస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+yellowing':
    'వరి ఆకులు పసుపు రంగులోకి మారడానికి పోషక లోపం, పొలంలో ఎక్కువ రోజులు నీరు నిల్వ ఉండటం లేదా వేరు సమస్యల వంటి అనేక కారణాలు ఉండవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే కొంత నీటిని బయటకు తీసి, పొలానికి ఆరుతడి ఇవ్వండి.\n' +
    '2. పొలం గట్లపై కలుపు లేకుండా శుభ్రం చేయండి మరియు మొక్కల వేర్లను పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పసుపు రంగు కింది పాత ఆకుల్లో ఉందా, లేక పై లేత ఆకుల్లో కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+spots-blight':
    'వరి ఆకులపై మచ్చలు వాతావరణ తేమ, శిలీంధ్ర తెగులు లేదా పోషక అసమతుల్యత వల్ల వచ్చే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి మరియు నత్రజని ఎరువులు అధికంగా వేయకండి.\n' +
    '2. మచ్చల ఆకారాన్ని గమనించి సమీప వ్యవసాయ అధికారికి చూపించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మచ్చలు గోధుమ రంగులో ఉన్నాయా, లేక కన్ను ఆకారంలో మచ్చలు ఉన్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+hopper-sucking':
    'వరిలో దోమ పోటు లేదా రసం పీల్చే పురుగుల లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ లేకుండా కొంత నీటిని బయటకు పంపి ఆరనివ్వండి.\n' +
    '2. పైరులో గాలి, వెలుతురు తగిలేలా కాలిబాటలు తీసుకోండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పొలంలో మొక్కలు సుడులుగా ఎండిపోతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+wilt-rot':
    'వరి మొక్కలు వాడిపోవడం లేదా ఎండిపోవడం వేరు కుళ్ళు, దోమ పోటు లేదా నీటి ఎద్దడి వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్కల మొదళ్ల దగ్గర దోమలు లేదా పురుగులు ఉన్నాయో చూడండి.\n' +
    '2. పొలంలో నీటి నిల్వ పరిస్థితిని సరిచూడండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పొలంలో నీరు ఉందా, లేక నేల ఎండిపోయిందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'paddy+stunted-growth':
    'వరి సరిగా పెరగకపోవడానికి నేల సారం లోపం, ఎక్కువ నీటి నిల్వ లేదా వేరు సమస్యలు కారణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీటి మట్టం సరిగ్గా ఉంచి, కలుపు నియంత్రణ చేయండి.\n' +
    '2. మొక్కల వేర్లను తీసి ఆరోగ్యంగా ఉన్నాయో లేదో చూడండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: నాట్లు వేసి ఎన్ని రోజులైంది? ఆకులు ఏ రంగులో ఉన్నాయి?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+wilt-rot':
    'పత్తి ఆకులు ఎండిపోవడం లేదా వాడిపోవడానికి అనేక కారణాలు ఉండవచ్చు — నేలలో తేమ తగ్గడం, ఎక్కువ నీరు నిల్వ ఉండటం, వేరు వాడు తెగులు లేదా రసం పీల్చే పురుగుల ఉధృతి.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపేలా కాలువలు సరిచేయండి; నేల బాగా ఎండిపోయి ఉంటే ఉదయం లేదా సాయంత్రం తేలికపాటి తడి ఇవ్వండి.\n' +
    '2. ఆకుల కింది భాగాన్ని పరిశీలించి రసం పీల్చే పురుగులు ఉన్నాయో చూడండి.\n' +
    '3. ఎండిపోతున్న మొక్క వేరు భాగాన్ని మరియు కాండాన్ని పరిశీలించి స్థానిక వ్యవసాయ అధికారికి చూపించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మొక్క మొత్తం వాడిపోతోందా, లేక ఆకుల అంచులు మాత్రమే ఎండిపోతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+yellowing':
    'పత్తి ఆకులు పసుపు లేదా ఎరుపు రంగులోకి మారడం పోషక లోపం, నేల తేమ సమస్య లేదా రసం పీల్చే పురుగుల వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ లేకుండా చూసి కలుపు తొలగించండి.\n' +
    '2. ఆకుల అడుగు భాగాన్ని పరిశీలించి దోమ లేదా తెల్లదోమ ఉనికిని చూడండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఆకులు పసుపుగా మారుతున్నాయా, ఎరుపుగా మారుతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+spots-blight':
    'పత్తి ఆకులపై మచ్చలు బాక్టీరియా లేదా శిలీంధ్ర తెగుళ్ల వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. తీవ్రంగా దెబ్బతిన్న ఆకులను వేరు చేయండి మరియు పొలంలో నీరు నిల్వ ఉండకుండా చూడండి.\n' +
    '2. మచ్చలు నల్లగా లేదా కోణాకారంలో ఉన్నాయో పరిశీలించి అధికారికి చూపించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: కాయలపై కూడా మచ్చలు కనిపిస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+borer-worm':
    'పత్తిలో కాయ పురుగు లేదా ఆకు తినే పురుగుల లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. దెబ్బతిన్న గుడ్డి పూలు మరియు పురుగు పట్టిన కాయలను ఏరి పొలం బయట నాశనం చేయండి.\n' +
    '2. పొలం చుట్టూ కలుపు మొక్కలు లేకుండా శుభ్రం చేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పురుగులు పూతపై ఉన్నాయా, లేక కాయల లోపల కనిపిస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+hopper-sucking':
    'పత్తిలో రసం పీల్చే పురుగుల లక్షణాలు కనిపించే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో పసుపు రంగు జిగురు అట్టలు కట్టి పురుగుల ఉనికిని గమనించండి.\n' +
    '2. పొలం గట్లపై ఉన్న కలుపు మొక్కలను శుభ్రంగా తొలగించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఆకుల అడుగున తెల్లదోమ లేదా పచ్చ దోమ కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'cotton+stunted-growth':
    'పత్తి మొక్కలు సరిగా పెరగకపోవడం నేలలో తేమ తగ్గడం, పోషక లోపం లేదా వేరు సమస్య వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో కలుపు తొలగించి, అవసరమైన మేరకు తేమ ఉండేలా చూడండి.\n' +
    '2. ఆకులపై పురుగులు లేదా వేరు సమస్య ఉందో పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పంట ఏ దశలో ఉంది (చిన్న మొక్క దశనా, పూత దశనా)?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'maize+yellowing':
    'మొక్కజొన్న ఆకులు పసుపు రంగులోకి మారడానికి పోషక లోపం, పొలంలో నీరు నిల్వ ఉండటం లేదా వేరు సమస్య వంటి అనేక కారణాలు ఉండవచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపండి.\n' +
    '2. కలుపు మొక్కలు పోషకాలను లాగేయకుండా కలుపు నియంత్రణ చేయండి.\n' +
    '3. భూసార పరీక్ష లేదా స్థానిక వ్యవసాయ అధికారి సూచనతో మాత్రమే పోషకాలు వేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పసుపు రంగు కింది ఆకుల్లో మొదలైందా, లేక సుడి ఆకుల్లో కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'maize+borer-worm':
    'మొక్కజొన్నలో కత్తెర పురుగు లేదా కాండం తొలుచు పురుగు లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. మొక్క సుడిని మరియు ఆకులపై రంధ్రాలను గమనించండి.\n' +
    '2. పొలంలో కలుపు లేకుండా శుభ్రంగా ఉంచండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మొక్క సుడి లోపల పొడిలాంటి విసర్జన లేదా రంధ్రాలు కనిపిస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'maize+spots-blight':
    'మొక్కజొన్న ఆకులపై మచ్చలు వాతావరణ తేమ లేదా ఆకు మాడు తెగులు వంటి వాటి వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి మరియు కలుపు తొలగించండి.\n' +
    '2. మచ్చలు ఎలా ఉన్నాయో అధికారికి చూపించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మచ్చలు పొడవుగా ఉన్నాయా, లేక గుండ్రంగా ఉన్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'maize+wilt-rot':
    'మొక్కజొన్న ఆకులు ఎండిపోవడం లేదా వాడిపోవడం నీటి ఎద్దడి, నీటి నిల్వ లేదా కాండం/వేరు సమస్య వల్ల రావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. నేల తేమను సరిచూసి అవసరమైతే తేలికపాటి తడి ఇవ్వండి లేదా నిల్వ నీటిని తీసేయండి.\n' +
    '2. కాండం మొదలు వద్ద కుళ్ళు ఉందో లేదో పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పంట కంకి దశలో ఉందా, లేక పెరుగుదల దశలో ఉందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'maize+stunted-growth':
    'మొక్కజొన్న సరిగా పెరగకపోవడానికి పోషక లోపం, కలుపు పోటీ, నీటి సమస్య లేదా సుడి పురుగు కారణం కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. కలుపు మొక్కలను శుభ్రంగా తొలగించండి.\n' +
    '2. మొక్క సుడి మరియు వేర్లను పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: ఆకుల రంగు పచ్చగానే ఉందా, లేక పసుపుగా మారుతోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'groundnut+stunted-growth':
    'వేరుశనగ పంట సరిగా పెరగకపోవడానికి అనేక కారణాలు ఉండవచ్చు — నేలలో తేమ సమస్య, వేరు పురుగులు, వేరు కుళ్ళు లేదా పోషక లోపం.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి మరియు కలుపు మొక్కలను తొలగించండి.\n' +
    '2. ఒక బలహీనమైన మొక్కను వేర్లతో సహా తీసి వేర్లపై కుళ్ళు లేదా పురుగులు ఉన్నాయో పరిశీలించండి.\n' +
    '3. భూసార పరీక్ష ఆధారంగా మాత్రమే పోషకాలు వేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: వేరుశనగ ఆకులు పసుపుగా ఉన్నాయా, లేక మొక్కలు అక్కడక్కడా ఎండిపోతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'groundnut+yellowing':
    'వేరుశనగ ఆకులు పసుపు రంగులోకి మారడం ఇనుము లేదా ఇతర పోషక లోపం, ఎక్కువ వర్షం/నీటి నిల్వ లేదా వేరు సమస్య వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే వెంటనే బయటకు పంపండి.\n' +
    '2. ఆకులపై మచ్చలు లేదా వేరు వద్ద సమస్య ఉందో పరిశీలించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పై లేత ఆకులు పసుపుగా ఉన్నాయా, లేక కింది ఆకులా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'groundnut+spots-blight':
    'వేరుశనగలో ఆకు మచ్చ లేదా తుప్పు తెగులు లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. పొలంలో నీరు నిల్వ ఉండకుండా కాలువలు సరిచేయండి.\n' +
    '2. మచ్చలు కింది ఆకుల్లో ఉన్నాయా లేదా ఆకులు రాలుతున్నాయా గమనించండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మచ్చలు నల్లగా/గోధుమగా ఉన్నాయా, ఆకులు రాలిపోతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'groundnut+wilt-rot':
    'వేరుశనగ మొక్కలు వాడిపోవడం లేదా ఎండిపోవడం వేరు కుళ్ళు, వేరు పురుగు లేదా తేమ లోపం వల్ల కావచ్చు.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఎండిపోతున్న మొక్క వేరు భాగాన్ని తీసి తెల్ల బూజు లేదా వేరు పురుగులు ఉన్నాయో చూడండి.\n' +
    '2. పొలంలో నీరు నిల్వ ఉండకుండా చూడండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: మొక్కలు గుంపులుగా ఎండిపోతున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,

  'groundnut+borer-worm':
    'వేరుశనగలో ఆకు తినే పురుగులు లేదా వేరు పురుగుల లక్షణాలు ఉండే అవకాశం ఉంది.\n\n' +
    'సురక్షితమైన మొదటి జాగ్రత్తలు:\n' +
    '1. ఆకులపై పురుగులు లేదా రంధ్రాలు ఉన్నాయో పరిశీలించండి.\n' +
    '2. పొలం గట్లపై కలుపు లేకుండా శుభ్రం చేయండి.\n\n' +
    'తదుపరి సహాయం కోసం చెప్పండి: పురుగులు ఆకులపై కనిపిస్తున్నాయా, లేక వేర్ల దగ్గర ఉన్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
};

const CROP_ONLY_GUIDANCE = {
  chilli:
    'మీరు మిర్చి పంట గురించి అడిగారు. మీకు ఖచ్చితమైన సహాయం చేయడానికి దయచేసి లక్షణం చెప్పండి:\n' +
    '1. ఆకులు పసుపుగా మారుతున్నాయా లేదా మచ్చలు వస్తున్నాయా?\n' +
    '2. ఆకులు ముడుచుకుంటున్నాయా, పురుగులు ఉన్నాయా, లేక మొక్క వాడిపోతుందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  paddy:
    'మీరు వరి పంట గురించి అడిగారు. దయచేసి వరిలో కనిపిస్తున్న మార్పును చెప్పండి:\n' +
    '1. ఆకులు పసుపు రంగులోకి మారుతున్నాయా లేదా మచ్చలు ఉన్నాయా?\n' +
    '2. పురుగులు, దోమ పోటు లేదా ఎండిపోవడం కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  cotton:
    'మీరు పత్తి పంట గురించి అడిగారు. దయచేసి పత్తిలో కనిపిస్తున్న సమస్యను చెప్పండి:\n' +
    '1. ఆకులు ఎండిపోతున్నాయా, పసుపుగా మారుతున్నాయా లేదా మచ్చలు ఉన్నాయా?\n' +
    '2. రసం పీల్చే పురుగులు లేదా కాయ పురుగులు కనిపిస్తున్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  maize:
    'మీరు మొక్కజొన్న పంట గురించి అడిగారు. దయచేసి లక్షణాన్ని చెప్పండి:\n' +
    '1. ఆకులు పసుపుగా మారుతున్నాయా లేదా మచ్చలు ఉన్నాయా?\n' +
    '2. సుడిలో పురుగులు ఉన్నాయా లేదా పెరుగుదల తక్కువగా ఉందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  groundnut:
    'మీరు వేరుశనగ పంట గురించి అడిగారు. దయచేసి లక్షణాన్ని చెప్పండి:\n' +
    '1. పంట సరిగా పెరగడం లేదా లేదా ఆకులు పసుపుగా మారుతున్నాయా?\n' +
    '2. ఆకులపై మచ్చలు, పురుగులు లేదా మొక్క వాడిపోవడం కనిపిస్తోందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  tomato:
    'మీరు టమాటా పంట గురించి అడిగారు. ఆకులు ముడుచుకుంటున్నాయా, వాడిపోతున్నాయా లేదా మచ్చలు ఉన్నాయా అనేది చెప్పండి.\n\n' +
    SAFETY_CONSULT_SUFFIX,
};

const SYMPTOM_ONLY_GUIDANCE = {
  yellowing:
    'ఆకులు పసుపు రంగులోకి మారడానికి పోషక లోపం, ఎక్కువ నీరు నిల్వ ఉండటం లేదా వేరు సమస్య వంటి అనేక కారణాలు ఉండవచ్చు.\n\n' +
    'మరింత సరైన సలహా కోసం దయచేసి చెప్పండి: మీ పంట పేరు ఏమిటి (ఉదాహరణకు: మిర్చి, వరి, పత్తి, మొక్కజొన్న లేదా వేరుశనగ)?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'spots-blight':
    'ఆకులపై మచ్చలు శిలీంధ్ర తెగులు, బాక్టీరియా, వైరస్ లేదా పోషక లోపం వల్ల రావచ్చు.\n\n' +
    'మరింత సరైన సలహా కోసం దయచేసి చెప్పండి: మీ పంట పేరు ఏమిటి మరియు మచ్చలు ఏ రంగులో ఉన్నాయి?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'wilt-rot':
    'మొక్కలు వాడిపోవడం లేదా ఆకులు ఎండిపోవడం నీటి ఎద్దడి, ఎక్కువ నీరు నిల్వ ఉండటం లేదా వేరు కుళ్ళు వల్ల రావచ్చు.\n\n' +
    'మరింత సరైన సలహా కోసం దయచేసి చెప్పండి: ఇది ఏ పంట మరియు పొలంలో నేల తడిగా ఉందా, ఎండిపోయిందా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'borer-worm':
    'పంటలో పురుగుల ఉనికి కనిపిస్తున్నట్లు అర్థమైంది.\n\n' +
    'మరింత సరైన సలహా కోసం దయచేసి చెప్పండి: మీ పంట పేరు ఏమిటి మరియు పురుగులు ఆకులను తింటున్నాయా, లేక కాయలు/కాండంపై ఉన్నాయా?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'stunted-growth':
    'పంట సరిగా పెరగకపోవడానికి నేల తేమ సమస్య, వేరు సమస్య లేదా పోషక లోపం వంటి అనేక కారణాలు ఉండవచ్చు.\n\n' +
    'మరింత సరైన సలహా కోసం దయచేసి చెప్పండి: మీ పంట పేరు ఏమిటి మరియు నాటి ఎన్ని రోజులైంది?\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'curl-thrips':
    'ఆకులు ముడుచుకుపోవడానికి రసం పీల్చే పురుగులు లేదా వైరస్ కారణం కావచ్చు.\n\n' +
    'మరింత సరైన సలహా కోసం మీ పంట పేరు (మిర్చి, పత్తి, టమాటా మొదలైనవి) చెప్పండి.\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'hopper-sucking':
    'రసం పీల్చే పురుగులు లేదా దోమ ఆశిస్తే మొక్క బలహీనపడవచ్చు. దయచేసి మీ పంట పేరు చెప్పండి.\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'flower-drop':
    'పూత రాలడానికి వేడి, నీటి హెచ్చుతగ్గులు లేదా పోషక లోపం కారణం కావచ్చు. దయచేసి మీ పంట పేరు చెప్పండి.\n\n' +
    SAFETY_CONSULT_SUFFIX,
  'water-fertilizer':
    'పంటకు నీరు మరియు ఎరువుల యాజమాన్యం భూమి రకం మరియు పంట దశపై ఆధారపడి ఉంటుంది. దయచేసి మీ పంట పేరు మరియు సమస్యను చెప్పండి.\n\n' +
    SAFETY_CONSULT_SUFFIX,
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
  'మీ పొలంలో మిర్చి, వరి, పత్తి, మొక్కజొన్న లేదా వేరుశనగ పంటల సమస్యలు, వర్షం/వరద నష్టపరిహారం వివరాలు, లేదా ప్రభుత్వ పథకాల గురించి తెలుగులో అడగండి.';

const DEFAULT_GENERAL_RESPONSE =
  'మీరు చెప్పిన వివరాలు స్పష్టంగా లేనందున మరింత వివరాలు కావాలి. దయచేసి మీ పంట పేరు మరియు మీకు ఏ విషయంలో సహాయం కావాలో చెప్పండి:\n' +
  '1. పంట ఆకులు, పురుగులు లేదా పెరుగుదల సమస్య గురించి తెలుసుకోవాలనుకుంటున్నారా?\n' +
  '2. వర్షాలు/వరదల వల్ల పంట నష్టం మరియు నష్టపరిహారం గురించి అడుగుతున్నారా?\n' +
  '3. ప్రభుత్వ సబ్సిడీలు లేదా పథకాల గురించి తెలుసుకోవాలనుకుంటున్నారా?\n\n' +
  'ప్రస్తుతానికి సమీప రైతు సేవా కేంద్రం (RSK) లేదా స్థానిక వ్యవసాయ అధికారిని సంప్రదించవచ్చు.';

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

const EXACT_LOCATION_REGEX =
  /([\u0C00-\u0C7Fa-zA-Z0-9_-]{2,}\s*(?:మండలం|గ్రామం|ఊరు|mandal|village))/i;
const PREFIX_LOCATION_REGEX =
  /(?:గ్రామం|ఊరు|మండలం)\s*(?:పేరు)?\s*[:\-]?\s*([\u0C00-\u0C7Fa-zA-Z0-9_-]{2,})/i;
const VAGUE_AREA_REGEX =
  /([\u0C00-\u0C7Fa-zA-Z0-9_-]{2,}\s*(?:దగ్గర|పక్కన|ప్రాంతం|region|near|around))|(?:విజయవాడ|అమరావతి|vijayawada|amaravati)/i;
const ACRES_REGEX =
  /(\d+(?:\.\d+)?|ఒక|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|ఏడు|ఎనిమిది|తొమ్మిది|పది|అర)\s*(?:ఎకరాలు|ఎకరాల|ఎకరా|ఎకరం|సెంట్లు|acres?)/i;
const TIMING_REGEX =
  /(నిన్న|మొన్న|ఈ రోజు|నేడు|గత వారం|వారం క్రితం|రోజుల క్రితం|నెల క్రితం|రాత్రి|ఇటీవల|ఈ వారం|yesterday|today|last week|days ago|week ago)/i;

function extractCompensationDetails(turns, slangId) {
  const details = {
    exactLocation: null,
    vagueLocation: null,
    crop: null,
    acres: null,
    damageExtent: null,
    damageTiming: null,
  };

  // Process oldest to newest so latest explicit corrections win cleanly
  const chronological = [...turns].reverse();

  for (const rawTurn of chronological) {
    const raw = (rawTurn || '').trim();
    if (!raw) continue;
    const normalized = normalizeRegionalExpressions(raw, slangId);

    const exactMatch = raw.match(EXACT_LOCATION_REGEX) || raw.match(PREFIX_LOCATION_REGEX);
    if (exactMatch?.[1]) {
      details.exactLocation = exactMatch[0].trim();
      details.vagueLocation = null;
    } else if (!details.exactLocation && VAGUE_AREA_REGEX.test(raw)) {
      details.vagueLocation = raw.match(VAGUE_AREA_REGEX)?.[0] || 'ప్రాంతం';
    }

    const foundCrop = findBestProfile(normalized, CROP_PROFILES);
    if (foundCrop) {
      details.crop = foundCrop;
    }

    const acresMatch = raw.match(ACRES_REGEX);
    if (acresMatch) {
      details.acres = acresMatch[0].trim();
    }

    if (/(పూర్తిగా|మొత్తం|పూర్తి|complete|total|100%)/i.test(raw)) {
      details.damageExtent = 'పూర్తిగా దెబ్బతింది';
    } else if (/(పాక్షికంగా|సగం|కొంత|కొద్దిగా|partial|half|50%)/i.test(raw)) {
      details.damageExtent = 'పాక్షికంగా దెబ్బతింది';
    }

    const timingMatch = raw.match(TIMING_REGEX);
    if (timingMatch) {
      details.damageTiming = timingMatch[0].trim();
    }
  }

  return details;
}

function buildCompensationResponse(
  farmerMessage,
  conversationHistory,
  slangId,
  hasDiseaseSecondary
) {
  const pastCompensationQuestions = conversationHistory
    .filter((entry) => entry.intent === INTENTS.CROP_LOSS_COMPENSATION)
    .map((entry) => entry.question || '');

  const allTurns = [farmerMessage, ...pastCompensationQuestions];
  const details = extractCompensationDetails(allTurns, slangId);

  const summaryParts = [];
  if (details.crop) summaryParts.push(`పంట: ${details.crop.label}`);
  if (details.exactLocation) summaryParts.push(`గ్రామం/మండలం: ${details.exactLocation}`);
  if (details.acres) summaryParts.push(`విస్తీర్ణం: ${details.acres}`);
  if (details.damageExtent) summaryParts.push(`నష్టం స్థాయి: ${details.damageExtent}`);
  if (details.damageTiming) summaryParts.push(`సమయం: ${details.damageTiming}`);

  let nextQuestion = '';
  if (!details.exactLocation) {
    nextQuestion = details.vagueLocation
      ? 'మీ ఖచ్చితమైన గ్రామం లేదా మండలం పేరు చెప్పగలరా?'
      : 'మీ గ్రామం, మండలం ఏది?';
  } else if (!details.crop) {
    nextQuestion =
      'ఏ పంట దెబ్బతింది? (ఉదాహరణకు: వరి, మిర్చి, పత్తి, మొక్కజొన్న లేదా వేరుశనగ)';
  } else if (!details.acres) {
    nextQuestion = `${details.exactLocation}లో మీ ${details.crop.label} పంట ఎంత ఎకరాల్లో దెబ్బతింది?`;
  } else if (!details.damageExtent) {
    nextQuestion =
      'పంట పూర్తిగా దెబ్బతిందా, లేక పాక్షికంగా (కొంత భాగం) దెబ్బతిందా?';
  } else if (!details.damageTiming) {
    nextQuestion =
      'ఈ నష్టం సుమారు ఎప్పుడు జరిగింది? (ఉదాహరణకు: నిన్న, మొన్న లేదా గత వారం)';
  }

  const lines = [];

  if (pastCompensationQuestions.length === 0) {
    lines.push(
      'మీ పంట నష్టం గురించి విన్నాను. ప్రకృతి వైపరీత్యాల వల్ల పంట దెబ్బతిన్నప్పుడు ప్రభుత్వ నష్టపరిహారం లేదా బీమా సహాయం అధికారిక అంచనా ప్రకారం మాత్రమే నిర్ణయించబడుతుంది.'
    );
  } else {
    lines.push('మీరు చెప్పిన వివరాలు నమోదు చేసుకున్నాను.');
  }

  if (summaryParts.length > 0) {
    lines.push(`ఇప్పటివరకు అందిన వివరాలు: ${summaryParts.join(' | ')}`);
  }

  if (nextQuestion) {
    lines.push(nextQuestion);
  } else {
    lines.push(
      'ధన్యవాదాలు రైతన్నా! పై వివరాలతో పాటు ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, బ్యాంక్ పాస్‌బుక్, ఈ-క్రాప్ (e-Crop) వివరాలు మరియు దెబ్బతిన్న పొలం ఫోటోలు తీసుకొని వెంటనే మీ సమీప రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారికి తెలియజేయండి.'
    );
  }

  if (hasDiseaseSecondary) {
    lines.push(
      'గమనిక: మీరు ఆకులపై మచ్చల గురించి కూడా ప్రస్తావించారు. పంట నష్టం వివరాల తర్వాత, ఆకుల మచ్చల గురించి విడిగా అడిగితే దానికి తగిన ప్రాథమిక జాగ్రత్తలు విడిగా తెలియజేస్తాను.'
    );
  }

  lines.push(COMPENSATION_DISCLAIMER);

  return {
    text: lines.join('\n\n'),
    cropLabel: details.crop?.label || 'పంట నష్టపరిహారం',
    cropObj: details.crop,
    details,
  };
}

function buildGovernmentSchemesResponse(matchedCrop, slangId) {
  const regionMeta = getSlangMeta(slangId);
  const cropLine = matchedCrop
    ? `${matchedCrop.label} పంటకు మరియు రైతులకు సంబంధించి`
    : 'రైతుల కోసం';

  const text =
    `${cropLine} ప్రభుత్వ పథకాలు, విత్తన/యంత్ర సబ్సిడీలు లేదా పంట బీమా వివరాలు ప్రస్తుత ప్రభుత్వ ఉత్తర్వులు, సీజన్ మరియు జిల్లా మార్గదర్శకాలపై ఆధారపడి ఉంటాయి.\n\n` +
    'నేను ఖచ్చితమైన సబ్సిడీ శాతం, మొత్తం లేదా చివరి తేదీలను ముందే చెప్పలేను — కానీ మీరు అర్హత తనిఖీ చేసుకోవడానికి ఇవి సిద్ధంగా ఉంచుకోండి:\n' +
    '1. ఆధార్ కార్డు మరియు బ్యాంక్ ఖాతా వివరాలు.\n' +
    '2. పట్టాదారు పాస్‌బుక్ / భూమి రికార్డులు మరియు ఈ-క్రాప్ (e-Crop) నమోదు వివరాలు.\n' +
    `3. మీ ${regionMeta.stateLabel} పరిధిలోని సమీప రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారిని కలిసి ప్రస్తుతం అమలులో ఉన్న పథకాలు మరియు దరఖాస్తు విధానం తెలుసుకోండి.\n\n` +
    'మీరు ఏ సహాయం గురించి అడుగుతున్నారు — విత్తన సబ్సిడీనా, పంట బీమానా, లేక ఆర్థిక సహాయ పథకమా?';

  return text;
}

function getRegionalContextNote(slangId) {
  const meta = getSlangMeta(slangId);
  if (slangId === 'rayalaseema') {
    return `${meta.slangLabel} ప్రాంతీయ సూచన: వర్షాధార మరియు పొడి నేలల్లో తేమ హెచ్చుతగ్గులను గమనిస్తూ ఉండండి.`;
  }
  if (slangId === 'coastal') {
    return `${meta.slangLabel} ప్రాంతీయ సూచన: కాలువ నీటి పొలాల్లో మురుగునీరు నిల్వ ఉండకుండా జాగ్రత్త తీసుకోండి.`;
  }
  if (slangId === 'uttarandhra') {
    return `${meta.slangLabel} ప్రాంతీయ సూచన: వర్షాల తర్వాత మడిలో అదనపు నీటిని బయటకు పంపడం ముఖ్యం.`;
  }
  if (slangId === 'telangana') {
    return `${meta.slangLabel} ప్రాంతీయ సూచన: నేల తేమ మరియు వాతావరణ మార్పులను బట్టి నీటి తడులు చూసుకోండి.`;
  }
  return '';
}

const SYMPTOM_VISUAL_QUERIES = {
  yellowing: 'ఆకులు పసుపు రంగు కారణాలు యాజమాన్యం',
  'stunted-growth': 'పంట పెరుగుదల లోపం యాజమాన్యం',
  'curl-thrips': 'ఆకు ముడత జిగురు అట్టలు యాజమాన్యం',
  'hopper-sucking': 'దోమ పోటు రసం పీల్చే పురుగుల యాజమాన్యం',
  'borer-worm': 'పురుగు నివారణ లింగాకర్షక బుట్టలు',
  'spots-blight': 'ఆకు మచ్చ తెగులు యాజమాన్యం',
  'wilt-rot': 'వాడు తెగులు ఆకులు ఎండిపోవడం యాజమాన్యం',
  'flower-drop': 'పూత పిందె రాలడం యాజమాన్యం',
  'water-fertilizer': 'నీరు ఎరువుల యాజమాన్యం',
};

function buildVisualReferenceLinks(intent, matchedCrop, matchedSymptom) {
  if (intent === INTENTS.CROP_LOSS_COMPENSATION || intent === INTENTS.GOVERNMENT_SCHEMES) {
    return [
      {
        title: 'ఆంధ్రప్రదేశ్ వ్యవసాయ శాఖ (AP Agriculture Portal)',
        url: 'https://www.apagrisnet.gov.in/',
        type: 'guide',
      },
      {
        title: 'పీఎం కిసాన్ / రైతు ప్రభుత్వ పోర్టల్ (PM-KISAN)',
        url: 'https://pmkisan.gov.in/',
        type: 'guide',
      },
      {
        title: 'పంట బీమా మరియు ప్రభుత్వ పథకాల సమాచారం (Vikaspedia తెలుగు)',
        url: 'https://te.vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ];
  }

  const cropName = matchedCrop?.label || 'పంట';
  const symptomQuery = matchedSymptom
    ? SYMPTOM_VISUAL_QUERIES[matchedSymptom.id]
    : 'పంట సస్యరక్షణ యాజమాన్యం';

  const searchQuery = encodeURIComponent(`${cropName} ${symptomQuery} తెలుగు`);

  return [
    {
      title: `${cropName} సమస్యపై వీడియో చూడండి (YouTube తెలుగు)`,
      url: `https://www.youtube.com/results?search_query=${searchQuery}`,
      type: 'video',
    },
    {
      title: 'ఆచార్య ఎన్.జి. రంగా వ్యవసాయ విశ్వవిద్యాలయం (ANGRAU)',
      url: 'https://angrau.ac.in/',
      type: 'guide',
    },
    {
      title: 'తెలుగు వ్యవసాయ సమాచారం (Vikaspedia / ICAR)',
      url: 'https://te.vikaspedia.in/agriculture/crop-production',
      type: 'guide',
    },
  ];
}

/**
 * Generates intent-classified, regional-slang-adapted Telugu agricultural guidance,
 * preserving standard Telugu `voiceText` and free official/educational links.
 */
export function getAgriculturalAdviceWithMeta(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  const normalized = normalizeRegionalExpressions(farmerMessage, slangId);
  const { primaryIntent, secondaryIntents } = classifyAgriculturalIntent(
    normalized,
    conversationHistory
  );

  const finalize = (
    standardText,
    cropLabel,
    cropObj,
    symptomObj,
    includeRegionHint = false
  ) => {
    const regionHint = includeRegionHint ? getRegionalContextNote(slangId) : '';
    const fullStandard = regionHint
      ? `${standardText}\n\n${regionHint}`
      : standardText;

    return {
      intent: primaryIntent,
      secondaryIntents,
      text: formatTextInSlang(fullStandard, slangId),
      voiceText: fullStandard,
      cropLabel,
      links: buildVisualReferenceLinks(primaryIntent, cropObj, symptomObj),
    };
  };

  if (!normalized) {
    return finalize(DEFAULT_GENERAL_RESPONSE, 'సాధారణ సలహా', null, null);
  }

  // 1. CROP_LOSS_COMPENSATION flow (highest priority for rain/flood/drought/compensation)
  if (primaryIntent === INTENTS.CROP_LOSS_COMPENSATION) {
    const hasDiseaseSecondary = secondaryIntents.includes(INTENTS.CROP_DISEASE);
    const comp = buildCompensationResponse(
      farmerMessage,
      conversationHistory,
      slangId,
      hasDiseaseSecondary
    );
    return finalize(comp.text, comp.cropLabel, comp.cropObj, null, false);
  }

  let matchedCrop = findBestProfile(normalized, CROP_PROFILES);

  // 2. GOVERNMENT_SCHEMES flow
  if (primaryIntent === INTENTS.GOVERNMENT_SCHEMES) {
    const schemeText = buildGovernmentSchemesResponse(matchedCrop, slangId);
    return finalize(
      schemeText,
      matchedCrop?.label ? `${matchedCrop.label} పథకాలు` : 'ప్రభుత్వ పథకాలు',
      matchedCrop,
      null,
      false
    );
  }

  // 3. CROP_DISEASE flow
  if (primaryIntent === INTENTS.CROP_DISEASE) {
    let matchedSymptom = findBestProfile(normalized, SYMPTOM_PROFILES);

    // Only recall crop/symptom context from prior CROP_DISEASE turns
    const diseaseHistory = conversationHistory.filter(
      (entry) => !entry.intent || entry.intent === INTENTS.CROP_DISEASE
    );

    if (diseaseHistory.length > 0 && (!matchedCrop || !matchedSymptom)) {
      for (const prev of diseaseHistory.slice(0, 4)) {
        const prevQuestion =
          prev.question || (prev.sender === 'farmer' ? prev.text : '');
        const prevNormalized = normalizeRegionalExpressions(prevQuestion, slangId);

        if (!matchedCrop) {
          const prevCrop = findBestProfile(prevNormalized, CROP_PROFILES);
          if (prevCrop) matchedCrop = prevCrop;
        }
        if (!matchedSymptom) {
          const prevSymptom = findBestProfile(prevNormalized, SYMPTOM_PROFILES);
          if (prevSymptom) matchedSymptom = prevSymptom;
        }
        if (matchedCrop && matchedSymptom) break;
      }
    }

    const cropLabel = matchedCrop?.label || 'పంట సమస్య';

    if (matchedCrop && matchedSymptom) {
      const exactKey = `${matchedCrop.id}+${matchedSymptom.id}`;
      if (SPECIFIC_GUIDANCE[exactKey]) {
        return finalize(
          SPECIFIC_GUIDANCE[exactKey],
          cropLabel,
          matchedCrop,
          matchedSymptom,
          true
        );
      }
      if (SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id]) {
        return finalize(
          `${matchedCrop.label} పంటలో మీరు చెప్పిన లక్షణాలకు సంబంధించిన ప్రాథమిక సలహా:\n\n${SYMPTOM_ONLY_GUIDANCE[matchedSymptom.id]}`,
          cropLabel,
          matchedCrop,
          matchedSymptom,
          true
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
  }

  // 4. GENERAL_AGRICULTURE flow (cultivation, greetings, unclear general queries)
  const isGreeting = GREETING_KEYWORDS.some((kw) => normalized.includes(kw));
  if (isGreeting) {
    return finalize(GREETING_RESPONSE, 'రైతు మిత్ర', null, null);
  }

  if (matchedCrop && CROP_ONLY_GUIDANCE[matchedCrop.id]) {
    return finalize(
      CROP_ONLY_GUIDANCE[matchedCrop.id],
      matchedCrop.label,
      matchedCrop,
      null
    );
  }

  const generalSymptom = findBestProfile(normalized, SYMPTOM_PROFILES);
  if (generalSymptom && SYMPTOM_ONLY_GUIDANCE[generalSymptom.id]) {
    return finalize(
      SYMPTOM_ONLY_GUIDANCE[generalSymptom.id],
      matchedCrop?.label || 'సాధారణ వ్యవసాయం',
      matchedCrop,
      generalSymptom
    );
  }

  return finalize(
    DEFAULT_GENERAL_RESPONSE,
    matchedCrop?.label || 'సాధారణ వ్యవసాయం',
    matchedCrop,
    null
  );
}

export function getAgriculturalAdvice(
  farmerMessage,
  conversationHistory = [],
  slangId = 'coastal'
) {
  return getAgriculturalAdviceWithMeta(farmerMessage, conversationHistory, slangId)
    .text;
}

import { SPEECH_STYLES } from './tts/speechStyle.js';
import {
  CROP_DEFS,
  getAssistantLocalePack,
  getCropLabel,
  OFFICIAL_LINKS_BY_LANGUAGE,
} from './i18n/assistantLocales.js';
import { formatTextInRegionalSlang, normalizeRegionalExpressions } from './i18n/regionalVocabulary.js';

/**
 * Custom User Question detection and response builder for continuing multi-turn chat.
 *
 * Allows farmers to speak or type any agricultural question outside the suggested
 * quick-reply options at any stage of the conversation while respecting strict safety
 * boundaries (no fabricated chemical dosages, subsidy numbers, or guaranteed payouts).
 */

const QUESTION_CUE_REGEX =
  /[?？]|\b(what|how|when|where|why|which|who|can i|should i|could i|is there|do i need|are there|explain|helpline|number)\b|(?:ఎలా|ఏమి|ఏంటి|ఎప్పుడు|ఎక్కడ|ఎందుకు|అవసరమా|వస్తుందా|చేయవచ్చా|చెప్పగలరా|హెల్ప్|நம்பர்|எப்படி|என்ன|எப்போது|எங்கே|ஏன்|செய்யலாமா|தேவையா|ಹೇಗೆ|ಏನು|ಯಾವಾಗ|ಎಲ್ಲಿ|ಏಕೆ|ಮಾಡಬಹುದಾ|ಬೇಕಾ|എങ്ങനെ|എന്ത്|എപ്പോൾ|എവിടെ|എന്തുകൊണ്ട്|ചെയ്യാമോ|വേണോ)/i;

export const CUSTOM_TOPIC_DEFS = [
  {
    id: 'soil_testing',
    keywords: [
      'soil test', 'soil health', 'soil pH', 'ph ', 'saline', 'alkaline', 'soil quality',
      'నేల పరీక్ష', 'మట్టి పరీక్ష', 'భూసార', 'మట్టి నమూనా',
      'மண் பரிசோதனை', 'மண் வள', 'மண் மாதிரி',
      'ಮಣ್ಣು ಪರೀಕ್ಷೆ', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ',
      'മണ്ണ് പരിശോധന', 'മണ്ണിന്റെ',
    ],
  },
  {
    id: 'fertilizer_nutrients',
    keywords: [
      'fertilizer', 'fertiliser', 'urea', 'dap', 'potash', 'npk', 'compost', 'manure', 'zinc', 'boron', 'micronutrient', 'nutrient', 'basal', 'top dress',
      'ఎరువు', 'ఎరువులు', 'యూరియా', 'డిఎపి', 'పోటాష్', 'జింక్', 'సేంద్రీయ ఎరువు', 'పశువుల ఎరువు', 'పోషకాలు',
      'உரம்', 'உரங்கள்', 'யூரியா', 'டிஏபி', 'பொட்டாஷ்', 'தொழு உரம்',
      'ಗೊಬ್ಬರ', 'ಯೂರಿಯಾ', 'ಡಿಎಪಿ', 'ಪೊಟ್ಯಾಶ್', 'ಕಾಂಪೋಸ್ಟ್',
      'വളം', 'യൂറിയ', 'ഡിഎപി', 'പൊട്ടാഷ്', 'കമ്പോസ്റ്റ്',
    ],
  },
  {
    id: 'seeds_sowing',
    keywords: [
      'seed', 'seeds', 'sowing', 'nursery', 'spacing', 'seed treatment', 'germination', 'variety', 'varieties', 'transplant',
      'విత్తన', 'విత్తనాలు', 'నారు', 'నారుమడి', 'నాట్లు', 'విత్తన శుద్ధి', 'రకం', 'రకాలు',
      'விதை', 'விதைகள்', 'விதை நேர்த்தி', 'நாற்று', 'நடவு', 'இடைவெளி',
      'ಬೀಜ', 'ಬೀಜೋಪಚಾರ', 'ಬಿತ್ತನೆ', 'ಸಸಿ', 'ತಳಿ',
      'വിത്ത്', 'വിത്തുകൾ', 'വിത്തുപചാരം', 'ഞാറ്', 'നടീൽ',
    ],
  },
  {
    id: 'irrigation_drainage',
    keywords: [
      'irrigation', 'water', 'drip', 'sprinkler', 'drainage', 'stagnant', 'watering', 'moisture',
      'నీరు', 'నీళ్లు', 'నీటి తడి', 'తడి', 'డ్రిప్', 'బిందు సేద్యం', 'తుంపర', 'మురుగు నీరు', 'కాలువ',
      'பாசனம்', 'தண்ணீர்', 'சொட்டு நீர்', 'வடிகால்',
      'ನೀರಾವರಿ', 'ನೀರು', 'ಹನಿ ನೀರಾವರಿ', 'ಬಸಿಗಾಲುವೆ',
      'ജലസേചനം', 'വെള്ളം', 'തുള്ളിനന', 'നീർവാർച്ച',
    ],
  },
  {
    id: 'documents_helpline_status',
    keywords: [
      'document', 'documents', 'aadhaar', 'aadhar', 'passbook', 'ecrop', 'e-crop', 'ccrc', 'tenant', 'lease', 'helpline', 'toll free', '1551', '1800', 'kisan call', 'status', 'officer', 'rsk', 'rbk', 'office', 'contact',
      'పత్రాలు', 'డాక్యుమెంట్', 'ఆధార్', 'పాస్‌బుక్', 'పాస్ బుక్', 'ఈ-క్రాప్', 'ఇ-క్రాప్', 'కౌలు', 'హెల్ప్', 'నెంబర్', 'నంబర్', 'స్టేటస్', 'అధికారి', 'కేంద్రం',
      'ஆவணங்கள்', 'ஆவணம்', 'ஆதார்', 'உதவி எண்', 'நிலுவை', 'அதிகாரி',
      'ದಾಖಲೆಗಳು', 'ದಾಖಲೆ', 'ಆಧಾರ್', 'ಸಹಾಯವಾಣಿ', 'ಅಧಿಕಾರಿ',
      'രേഖകൾ', 'ആധാർ', 'ഹെൽപ്പ്', 'നമ്പർ', 'ഉദ്യോഗസ്ഥൻ',
    ],
  },
  {
    id: 'spray_protection_safety',
    keywords: [
      'neem', 'spray', 'pesticide', 'fungicide', 'insecticide', 'chemical', 'dosage', 'organic spray', 'trap',
      'వేప', 'పిచికారీ', 'పురుగు మందు', 'తెగులు మందు', 'మందు ఎంత', 'మోతాదు', 'ఎర',
      'வேப்ப', 'தெளிப்பு', 'மருந்து', 'அளவு',
      'ಬೇವಿನ', 'ಸಿಂಪಡಣೆ', 'ಔಷಧಿ', 'ಪ್ರಮಾಣ',
      'വേപ്പെണ്ണ', 'തളിക്കൽ', 'മരുന്ന്', 'അളവ്',
    ],
  },
  {
    id: 'harvest_storage_market',
    keywords: [
      'harvest', 'storage', 'store', 'drying', 'moisture', 'msp', 'market', 'mandi', 'e-nam', 'price', 'sell', 'selling',
      'కోత', 'నిల్వ', 'ఎండబెట్టడం', 'గిట్టుబాటు', 'ధర', 'మార్కెట్', 'అమ్మకం',
      'அறுவடை', 'சேமிப்பு', 'விலை', 'சந்தை',
      'ಕೊಯ್ಲು', 'ಸಂಗ್ರಹಣೆ', 'ಬೆಲೆ', 'ಮಾರುಕಟ್ಟೆ',
      'വിളവെടുപ്പ്', 'സംഭരണം', 'വില', 'വിപണി',
    ],
  },
];

const CUSTOM_LOCALES = {
  en: {
    customBadge: 'Custom Question',
    resumePrevPrefix: 'Continue previous topic',
    askAnotherOption: 'Ask another question',
    topics: {
      soil_testing: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Soil testing before major fertilizer decisions helps avoid overspending and protects crop roots.\n2. Collect small soil samples from 5–6 spots in a zig-zag pattern across your field (avoiding bunds or manure heaps) and mix them cleanly.\n3. Take the sample to your nearest Rythu Seva Kendra (RSK) / Soil Testing Lab for a Soil Health Card report.\n4. Base fertilizer selection strictly on that local lab recommendation rather than guesswork.`,
        voice:
          'To test your soil properly, collect small samples from several spots across your field, mix them cleanly, and submit them at your nearest Rythu Seva Kendra soil lab before deciding fertilizers.',
      },
      fertilizer_nutrients: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Right nutrient timing matters more than applying extra chemical fertilizer.\n2. Because safe quantities vary widely by soil test results, crop stage, and moisture, avoid guessing doses.\n3. Prefer well-decomposed farmyard manure/compost during land preparation and split nitrogen applications cleanly around active growth.\n4. Confirm the crop-stage-specific dose with your local Agriculture Officer or RSK agronomist.`,
        voice:
          'Good nutrient balance depends on crop stage and soil condition. Avoid guessing chemical fertilizer amounts—use soil test guidance and confirm exact quantities with your Agriculture Officer.',
      },
      seeds_sowing: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Choose certified, locally recommended varieties from trusted government outlets or RSK / Agriculture Department counters and keep the bill safely.\n2. Check germination on a small sample of seeds in moist cloth before full sowing.\n3. Keep recommended row spacing and drainage channels clear to reduce early damping-off and fungal spread.\n4. Ask your local Agriculture Officer which seed treatment method fits your region before sowing.`,
        voice:
          'Always use certified locally suited seeds with a purchase bill, test a small batch for germination, and confirm local seed treatment practices with your Agriculture Officer.',
      },
      irrigation_drainage: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Avoid standing water stagnation in non-aquatic crops and keep field drainage bunds clear before heavy rain.\n2. Critical moisture stages (flowering and grain/pod filling) need timely light irrigation rather than flooding the field.\n3. Irrigate early morning or late evening to cut evaporation loss.\n4. Check with your Mandal/Block office if state micro-irrigation (drip/sprinkler) support applies in your area.`,
        voice:
          'Keep field drainage open before heavy rain, avoid over-flooding, and water carefully during flowering and grain filling stages. You can also ask your local office about drip or sprinkler support.',
      },
      documents_helpline_status: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Typically kept ready for field verification & schemes: Aadhaar card, bank passbook, land/pattadar record (or valid tenant certificate where applicable), and e-Crop / sowing proof.\n2. For official clarification without middlemen, contact your village/mandal Rythu Seva Kendra (RSK / Krishi Bhavan) or Agriculture Officer.\n3. Farmers across India can also call the Kisan Call Center helpline at 1800-180-1551 (toll-free) or check official portals below.\n4. Remember: exact eligibility rules and dates are confirmed only by the concerned government department.`,
        voice:
          'Keep your Aadhaar, bank passbook, land or tenant record, and crop sowing proof ready, and verify status directly at your Rythu Seva Kendra or by calling the toll-free Kisan Call Center 1800-180-1551.',
      },
      spray_protection_safety: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. For safety, Rythu Mitra never recommends chemical pesticide brands or specific per-liter dosages without physical inspection.\n2. Before spraying anything, inspect the underside of leaves across several plants, remove badly affected parts, and ensure good field drainage.\n3. Gentle preventive practices (field sanitation, pheromone/sticky traps, or extension-approved botanical care) should still be verified locally.\n4. Show a clear leaf photo or sample to your Agriculture Officer / RSK staff before mixing any spray.`,
        voice:
          'Please do not spray unverified chemicals or guess mixing ratios. Show a leaf sample or clear photo to your local Agriculture Officer first so they can guide you safely.',
      },
      harvest_storage_market: {
        screen: (q, cropNote) =>
          `Regarding your question${cropNote} (“${q}”):\n\n1. Harvest at right physiological maturity and avoid harvesting immediately when fields or mornings are soaked.\n2. Dry produce thoroughly on clean tarpaulins/yards before bagging to prevent fungal rot and quality loss.\n3. Store bags off the bare floor on wooden pallets away from damp walls.\n4. Check regulated procurement centers, Rythu Bazars / mandis, or e-NAM prices before selling.`,
        voice:
          'Harvest at proper maturity, dry your grain or produce cleanly before bagging, store it off damp floors, and check regulated mandi or procurement rates before selling.',
      },
      general: {
        screen: (q, cropNote) =>
          `I heard your custom question${cropNote}: “${q}”.\n\nHere is safe practical guidance to continue:\n1. Note your exact crop stage, field moisture/weather over the last few days, and any visible changes on plants or soil.\n2. For region-specific inputs, subsidies, or treatment steps, verify with your nearest Rythu Seva Kendra (RSK) / Agriculture Officer or call the Kisan Call Center (1800-180-1551).\n3. You can pick an option below or ask another custom question by voice or text anytime.`,
        voice:
          'I noted your custom question. Check your current crop stage and field condition, verify local recommendations with your Rythu Seva Kendra or Agriculture Officer, and ask another question or pick an option anytime.',
      },
    },
  },
  te: {
    customBadge: 'మీ స్వంత ప్రశ్న',
    resumePrevPrefix: 'ముందటి విషయాన్ని కొనసాగించండి',
    askAnotherOption: 'మరో ప్రశ్న అడగండి',
    topics: {
      soil_testing: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. ఎరువులు వేసే ముందు మట్టి పరీక్ష చేయించుకోవడం వల్ల అనవసర ఖర్చు తగ్గి పంటకు సరైన పోషకాలు అందుతాయి.\n2. పొలంలోని 5–6 చోట్ల నుండి (గట్లు లేదా ఎరువు కుప్పల దగ్గర కాకుండా) కొద్దిగా మట్టిని సేకరించి శుభ్రంగా కలపండి.\n3. దగ్గరలోని రైతు సేవా కేంద్రం (RSK) లేదా భూసార పరీక్ష కేంద్రంలో ఇచ్చి హెల్త్ కార్డ్ రిపోర్ట్ తీసుకోండి.\n4. ఆ రిపోర్ట్ ఆధారంగా వ్యవసాయ అధికారి సూచించిన ఎరువులనే వాడండి.`,
        voice:
          'మట్టి పరీక్ష కోసం పొలంలో ఐదు ఆరు చోట్ల నుండి మట్టి నమూనా సేకరించి, దగ్గరలోని రైతు సేవా కేంద్రంలో పరీక్ష చేయించండి. ఆ రిపోర్ట్ ప్రకారమే ఎరువులు వేయండి.',
      },
      fertilizer_nutrients: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. ఎక్కువ రసాయన ఎరువులు వేయడం కంటే సరైన దశలో, సరైన సమతుల్యతతో వేయడం ముఖ్యం.\n2. మట్టి రకం, పంట వయస్సు, తేమను బట్టి మోతాదు మారుతుంది కాబట్టి అంచనాగా లెక్కలు చెప్పడం సురక్షితం కాదు.\n3. దుక్కిలో బాగా కుళ్లిన పశువుల ఎరువు/కంపోస్టు వేసి, నత్రజని ఎరువులను విడతల వారీగా ఇవ్వడం మంచిది.\n4. ఖచ్చితమైన మోతాదు కోసం మీ మండల వ్యవసాయ అధికారి లేదా RSK సిబ్బందిని అడిగి నిర్ధారించుకోండి.`,
        voice:
          'పంట వయస్సు, మట్టి తేమను బట్టి ఎరువుల మోతాదు మారుతుంది. అంచనాగా ఎక్కువ ఎరువులు వేయకుండా, మీ రైతు సేవా కేంద్రం అధికారిని అడిగి సరైన మోతాదు తెలుసుకోండి.',
      },
      seeds_sowing: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. ధృవీకరించిన విత్తనాలను (RSK / ప్రభుత్వ గుర్తింపు పొందిన దుకాణాలు) కొనుగోలు చేసి బిల్లును తప్పకుండా భద్రపరచుకోండి.\n2. పూర్తి విత్తే ముందు కొద్దిగా విత్తనాలను తడి గుడ్డలో ఉంచి మొలక శాతాన్ని పరీక్షించుకోండి.\n3. మొక్కల మధ్య సరైన దూరం మరియు మురుగు నీటి కాలువలు ఉంచితే కుళ్ళు తెగుళ్లు తగ్గుతాయి.\n4. విత్తన శుద్ధి గురించి నాట్లు వేసే ముందే మీ ప్రాంత వ్యవసాయ అధికారి సలహా తీసుకోండి.`,
        voice:
          'ధృవీకరించిన విత్తనాలు కొని బిల్లు భద్రంగా ఉంచుకోండి. ముందుగా మొలక పరీక్ష చేసుకుని, విత్తన శుద్ధిపై వ్యవసాయ అధికారి సలహా ప్రకారం నాట్లు వేయండి.',
      },
      irrigation_drainage: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. వర్షాలు ఎక్కువగా ఉన్నప్పుడు పొలంలో నీరు నిలవకుండా మురుగు నీటి కాలువలు శుభ్రంగా ఉంచండి.\n2. పూత, పిందె లేదా గింజ కట్టే దశలో తేమ లోపం రాకుండా తేలికపాటి తడులు ఇవ్వండి.\n3. ఎండ ఎక్కువగా ఉన్నప్పుడు కాకుండా ఉదయం లేదా సాయంత్రం నీరు పెట్టడం మంచిది.\n4. డ్రిప్ లేదా తుంపర సేద్యం సబ్సిడీ వివరాల కోసం మీ రైతు సేవా కేంద్రాన్ని సంప్రదించండి.`,
        voice:
          'పొలంలో నీరు నిలవకుండా డ్రైనేజీ జాగ్రత్తలు తీసుకోండి. పూత, గింజ దశల్లో సమయానికి తేలికపాటి నీరు పెట్టండి. డ్రిప్ సబ్సిడీపై స్థానిక కేంద్రంలో విచారించండి.',
      },
      documents_helpline_status: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. సాధారణంగా పథకాలు, పరిహారం మరియు వెరిఫికేషన్ కోసం: ఆధార్ కార్డు, బ్యాంక్ పాస్‌బుక్, పట్టాదార్ పాస్‌బుక్ (లేదా కౌలు కార్డు/CCRC), ఈ-క్రాప్ నమోదు వివరాలు సిద్ధంగా ఉంచుకోవాలి.\n2. మధ్యవర్తులపై ఆధారపడకుండా మీ గ్రామ/మండల రైతు సేవా కేంద్రం (RSK) లేదా వ్యవసాయ అధికారి దగ్గర అధికారిక వివరాలు సరిచూసుకోండి.\n3. కిసాన్ కాల్ సెంటర్ ఉచిత నంబర్ 1800-180-1551 కు కూడా ఫోన్ చేసి సందేహాలు అడగవచ్చు.\n4. ఖచ్చితమైన అర్హత మరియు గడువు తేదీలను సంబంధిత శాఖ పోర్టల్‌లో మాత్రమే నిర్ధారించుకోండి.`,
        voice:
          'ఆధార్, బ్యాంక్ పాస్‌బుక్, భూమి లేదా కౌలు పత్రాలు, ఈ-క్రాప్ వివరాలు దగ్గర ఉంచుకుని రైతు సేవా కేంద్రంలో లేదా ఉచిత కిసాన్ కాల్ సెంటర్ 1800-180-1551 ద్వారా తెలుసుకోండి.',
      },
      spray_protection_safety: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. పొలం పరిస్థితి చూడకుండా రసాయన పురుగుమందుల పేర్లు లేదా లీటరు మోతాదులు రైతు మిత్ర చెప్పదు (పంట మరియు ఆరోగ్య భద్రత కోసం).\n2. ఏదైనా పిచికారీ చేసే ముందు పొలంలో కొన్ని మొక్కల ఆకుల అడుగు భాగాన్ని పరిశీలించి, పూర్తిగా దెబ్బతిన్న ఆకులను తొలగించండి.\n3. జీవ నియంత్రణ లేదా వేప సంబంధిత జాగ్రత్తలను కూడా మీ ప్రాంత పరిస్థితిని బట్టి నిర్ధారించుకోండి.\n4. దెబ్బతిన్న ఆకు లేదా ఫోటోను మీ వ్యవసాయ అధికారి / RSK లో చూపించిన తర్వాతే సరైన మందు వాడండి.`,
        voice:
          'పొలం చూడకుండా మందుల పేర్లు లేదా మోతాదులు వాడవద్దు. ముందుగా ఆకును లేదా ఫోటోను మీ వ్యవసాయ అధికారికి చూపించి వారి సూచన ప్రకారమే పిచికారీ చేయండి.',
      },
      harvest_storage_market: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన ప్రశ్న${cropNote} (“${q}”):\n\n1. పంట సరిగ్గా పండిన తర్వాతే కోత కోయండి; మంచు లేదా తడి ఎక్కువగా ఉన్న సమయంలో కోతలు వాయిదా వేయండి.\n2. బస్తాలలో నింపే ముందు ధాన్యాన్ని లేదా పంటను శుభ్రమైన టార్పాలిన్లపై బాగా ఆరబెట్టండి.\n3. నిల్వ చేసేటప్పుడు గోడలకు దూరంగా, నేరుగా నేల మీద కాకుండా చెక్క పలకలపై ఉంచండి.\n4. అమ్మే ముందు ప్రభుత్వ కొనుగోలు కేంద్రాలు, మార్కెట్ యార్డులు లేదా e-NAM ధరలను పరిశీలించండి.`,
        voice:
          'పంట పూర్తిగా పక్వానికి వచ్చాకే కోత కోసి, బాగా ఆరబెట్టిన తర్వాత శుభ్రంగా నిల్వ చేయండి. అమ్మకం ముందు ప్రభుత్వ కొనుగోలు కేంద్రం లేదా మార్కెట్ ధరలను తెలుసుకోండి.',
      },
      general: {
        screen: (q, cropNote) =>
          `మీరు అడిగిన స్వంత ప్రశ్న${cropNote}: “${q}”\n\nఈ విషయంపై సురక్షితమైన సాధారణ సూచనలు:\n1. మీ పంట ప్రస్తుత వయస్సు, గత కొన్ని రోజుల వాతావరణం మరియు పొలంలో తేమ పరిస్థితిని నోట్ చేసుకోండి.\n2. మీ ప్రాంతానికి తగిన ఖచ్చితమైన విత్తనాలు, ఎరువులు లేదా ప్రభుత్వ పథకాల వివరాల కోసం దగ్గరలోని రైతు సేవా కేంద్రం (RSK) / వ్యవసాయ అధికారిని సంప్రదించండి (లేదా ఉచిత కిసాన్ కాల్ సెంటర్ 1800-180-1551 కు కాల్ చేయండి).\n3. మీరు కింద ఉన్న ఆప్షన్లను ఎంచుకోవచ్చు లేదా మాట్లాడి/టైప్ చేసి మరో స్వంత ప్రశ్న అడగవచ్చు.`,
        voice:
          'మీ స్వంత ప్రశ్న అర్థమైంది. మీ పంట దశ మరియు పొలం పరిస్థితిని బట్టి స్థానిక రైతు సేవా కేంద్రం లేదా వ్యవసాయ అధికారి సలహా తీసుకోండి. ఇంకా ఏదైనా ప్రశ్న ఉంటే అడగవచ్చు.',
      },
    },
  },
  ta: {
    customBadge: 'தனிப்பயன் கேள்வி',
    resumePrevPrefix: 'முந்தைய தலைப்பை தொடரவும்',
    askAnotherOption: 'மற்றொரு கேள்வி கேட்கவும்',
    topics: {
      soil_testing: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. உரம் இடுவதற்கு முன் மண் பரிசோதனை செய்வது தேவையற்ற செலவைக் குறைக்கும்.\n2. வயலின் 5–6 இடங்களில் மண் மாதிரிகளை எடுத்து சுத்தமாகக் கலந்து அருகிலுள்ள வேளாண் விரிவாக்க மையம் / மண் பரிசோதனை கூடத்தில் கொடுக்கவும்.\n3. மண் வள அட்டையின் அடிப்படையில் மட்டுமே உரங்களைத் தேர்வு செய்யவும்.`,
        voice:
          'வயலின் பல இடங்களில் மண் மாதிரி எடுத்து அருகிலுள்ள வேளாண் மையத்தில் பரிசோதித்து, அதன் அடிப்படையில் உரம் இடவும்.',
      },
      fertilizer_nutrients: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. அதிக உரம் போடுவதை விட பயிர் வளர்ச்சி நிலைக்கு ஏற்ப சரியான நேரத்தில் இடுவது முக்கியம்.\n2. பாதுகாப்பான அளவு மண் பரிசோதனை மற்றும் பயிர் நிலையைப் பொறுத்தது; எனவே வேளாண் அலுவலரிடம் உறுதிப்படுத்திய பிறகே அளவைத் தீர்மானிக்கவும்.`,
        voice:
          'பயிர் வளர்ச்சி நிலை மற்றும் மண் பரிசோதனை அடிப்படையில் வேளாண் அலுவலரிடம் ஆலோசனை பெற்று உரம் இடவும்.',
      },
      seeds_sowing: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. சான்றளிக்கப்பட்ட விதைகளை அங்கீகரிக்கப்பட்ட மையங்களில் வாங்கி ரசீதைப் பாதுகாக்கவும்.\n2. விதைப்பதற்கு முன் முளைப்புத் திறனை சோதித்து, வேளாண் அலுவலரின் வழிகாட்டுதலின்படி விதை நேர்த்தி செய்யவும்.`,
        voice:
          'சான்றளிக்கப்பட்ட விதைகளை ரசீதுடன் வாங்கி, முளைப்புத் திறனை சோதித்த பின் வேளாண் அலுவலர் ஆலோசனைப்படி விதைக்கவும்.',
      },
      irrigation_drainage: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. மழை காலத்தில் வயலில் தண்ணீர் தேங்காமல் வடிகால் வசதியை சுத்தமாக வைத்திருக்கவும்.\n2. பூக்கும் மற்றும் மணி பிடிக்கும் பருவத்தில் மண் ஈரப்பதம் குறையாமல் கவனிக்கவும். சொட்டு நீர் பாசன மானியம் பற்றி வேளாண் அலுவலகத்தில் விசாரிக்கவும்.`,
        voice:
          'வயலில் தண்ணீர் தேங்காமல் வடிகால் வசதியை சரி செய்து, முக்கிய வளர்ச்சி பருவங்களில் சரியான அளவு நீர் பாய்ச்சவும்.',
      },
      documents_helpline_status: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. ஆதார் அட்டை, வங்கி பாஸ்புக், நில ஆவணம் (சிட்டா/அடங்கல் அல்லது குத்தகை சான்று), பயிர் சாகுபடி ஆதாரம் ஆகியவற்றை தயாராக வைத்திருக்கவும்.\n2. உங்கள் பகுதி வேளாண் அலுவலர் அல்லது கிசான் உதவி எண் 1800-180-1551 மூலம் அதிகாரப்பூர்வ தகவலைச் சரிபார்க்கவும்.`,
        voice:
          'ஆதார், வங்கி பாஸ்புக், நில ஆவணங்களுடன் உங்கள் வேளாண் அலுவலர் அல்லது 1800-180-1551 உதவி எண்ணைத் தொடர்பு கொள்ளவும்.',
      },
      spray_protection_safety: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. வயலை நேரில் பார்க்காமல் ரசாயன மருந்து பெயர்கள் அல்லது அளவுகளை ரைது மித்ரா பரிந்துரைக்காது.\n2. பாதிக்கப்பட்ட இலை அல்லது தெளிவான புகைப்படத்தை உங்கள் வேளாண் அலுவலரிடம் காட்டி பாதுகாப்பான ஆலோசனை பெறவும்.`,
        voice:
          'நீங்களாக மருந்து அளவுகளைத் தீர்மானிக்க வேண்டாம். பாதிக்கப்பட்ட இலையை வேளாண் அலுவலரிடம் காட்டி ஆலோசனை பெறவும்.',
      },
      harvest_storage_market: {
        screen: (q, cropNote) =>
          `உங்கள் கேள்விக்கு (${cropNote ? `${cropNote.trim()} — ` : ''}“${q}”):\n\n1. பயிர் சரியான முதிர்ச்சி அடைந்த பின் அறுவடை செய்து, நன்கு உலர்த்திய பிறகே சேமிக்கவும்.\n2. விற்பனைக்கு முன் ஒழுங்குமுறை விற்பனைக் கூடம் அல்லது அரசு கொள்முதல் நிலைய விலைகளைச் சரிபார்க்கவும்.`,
        voice:
          'பயிர் முதிர்ந்த பின் அறுவடை செய்து நன்கு உலர்த்தி சேமிக்கவும்; விற்பனைக்கு முன் அரசு கொள்முதல் விலைகளை பார்க்கவும்.',
      },
      general: {
        screen: (q, cropNote) =>
          `உங்கள் தனிப்பயன் கேள்வி${cropNote} (“${q}”) பெறப்பட்டது:\n\n1. உங்கள் பயிர் நிலை மற்றும் வயலின் தற்போதைய சூழலைக் குறித்துக்கொண்டு, உள்ளூர் வேளாண் அலுவலர் அல்லது கிசான் உதவி மையம் (1800-180-1551) மூலம் உறுதிப்படுத்தவும்.\n2. கீழே உள்ள விருப்பங்களைத் தேர்ந்தெடுக்கலாம் அல்லது மற்றொரு கேள்வியைப் பேசி / தட்டச்சு செய்து தொடரலாம்.`,
        voice:
          'உங்கள் கேள்வி புரிந்தது. பயிர் நிலையைக் கவனித்து உங்கள் வேளாண் அலுவலரிடம் உறுதிப்படுத்தவும். மேலும் கேள்விகள் இருந்தால் கேட்கலாம்.',
      },
    },
  },
  kn: {
    customBadge: 'ಸ್ವಂತ ಪ್ರಶ್ನೆ',
    resumePrevPrefix: 'ಹಿಂದಿನ ವಿಷಯ ಮುಂದುವರಿಸಿ',
    askAnotherOption: 'ಮತ್ತೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ',
    topics: {
      soil_testing: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ರಸಗೊಬ್ಬರ ಬಳಸುವ ಮೊದಲು ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸುವುದು ಅನಗತ್ಯ ಖರ್ಚು ತಪ್ಪಿಸುತ್ತದೆ.\n2. ಹೊಲದ 5–6 ಕಡೆಗಳಿಂದ ಮಣ್ಣಿನ ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಮಣ್ಣು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ಪರೀಕ್ಷಿಸಿ.\n3. ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ವರದಿಯ ಪ್ರಕಾರವೇ ಗೊಬ್ಬರ ಬಳಸಿ.`,
        voice:
          'ಹೊಲದ ಹಲವು ಭಾಗಗಳಿಂದ ಮಣ್ಣು ಸಂಗ್ರಹಿಸಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ, ವರದಿ ಪ್ರಕಾರ ಗೊಬ್ಬರ ಬಳಸಿ.',
      },
      fertilizer_nutrients: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಬೆಳೆ ಹಂತ ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಗೊಬ್ಬರ ನೀಡುವುದು ಉತ್ತಮ.\n2. ನಿಖರ ಪ್ರಮಾಣಕ್ಕಾಗಿ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಸಲಹೆ ಪಡೆಯಿರಿ; ಅಂದಾಜಿನ ಮೇಲೆ ಹೆಚ್ಚು ರಸಗೊಬ್ಬರ ಹಾಕಬೇಡಿ.`,
        voice:
          'ಬೆಳೆ ಹಂತ ಮತ್ತು ಮಣ್ಣು ಪರೀಕ್ಷೆಗೆ ಅನುಗುಣವಾಗಿ ಕೃಷಿ ಅಧಿಕಾರಿಯ ಸಲಹೆ ಪಡೆದು ಸರಿಯಾದ ಪ್ರಮಾಣದಲ್ಲಿ ಗೊಬ್ಬರ ನೀಡಿ.',
      },
      seeds_sowing: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಪ್ರಮಾಣೀಕೃತ ಬೀಜಗಳನ್ನು ಅಧಿಕೃತ ಕೇಂದ್ರಗಳಿಂದ ರಸೀದಿ ಸಹಿತ ಖರೀದಿಸಿ.\n2. ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಮೊಳಕೆಯೊಡೆಯುವಿಕೆ ಪರೀಕ್ಷಿಸಿ, ಕೃಷಿ ಅಧಿಕಾರಿಯ ಮಾರ್ಗದರ್ಶನದಂತೆ ಬೀಜೋಪಚಾರ ಮಾಡಿ.`,
        voice:
          'ಪ್ರಮಾಣೀಕೃತ ಬೀಜಗಳನ್ನು ಬಿಲ್ ಸಹಿತ ಖರೀದಿಸಿ, ಮೊಳಕೆ ಪರೀಕ್ಷಿಸಿ ಮತ್ತು ಕೃಷಿ ಅಧಿಕಾರಿಯ ಸಲಹೆಯಂತೆ ಬಿತ್ತನೆ ಮಾಡಿ.',
      },
      irrigation_drainage: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಮಳೆಗಾಲದಲ್ಲಿ ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಬಸಿಗಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.\n2. ಹೂವು ಮತ್ತು ಕಾಳು ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ತೇವಾಂಶ ಕಡಿಮೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ; ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿಗಾಗಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ವಿಚಾರಿಸಿ.`,
        voice:
          'ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಬಸಿಗಾಲುವೆ ಸರಿಪಡಿಸಿ ಮತ್ತು ಮುಖ್ಯ ಹಂತಗಳಲ್ಲಿ ಸಮಯಕ್ಕೆ ನೀರು ನೀಡಿ.',
      },
      documents_helpline_status: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಆಧಾರ್ ಕಾರ್ಡ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್, ಪಹಣಿ/ಭೂ ದಾಖಲೆ ಮತ್ತು ಬೆಳೆ ಸಮೀಕ್ಷೆ ವಿವರಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.\n2. ಅಧಿಕೃತ ಮಾಹಿತಿಗಾಗಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ 1800-180-1551 ಅನ್ನು ಸಂಪರ್ಕಿಸಿ.`,
        voice:
          'ಆಧಾರ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಮತ್ತು ಭೂ ದಾಖಲೆಗಳೊಂದಿಗೆ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ 1800-180-1551 ಸಹಾಯವಾಣಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
      },
      spray_protection_safety: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಹೊಲವನ್ನು ನೋಡದೆ ರಾಸಾಯನಿಕ ಔಷಧಿ ಹೆಸರು ಅಥವಾ ಪ್ರಮಾಣವನ್ನು ರೈತ ಮಿತ್ರ ಸೂಚಿಸುವುದಿಲ್ಲ.\n2. ಹಾನಿಗೊಳಗಾದ ಎಲೆ ಅಥವಾ ಫೋಟೋವನ್ನು ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ತೋರಿಸಿ ಸುರಕ್ಷಿತ ಸಲಹೆ ಪಡೆಯಿರಿ.`,
        voice:
          'ಅಂದಾಜಿನ ಮೇಲೆ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಡಿ. ಮೊದಲು ಹಾನಿಗೊಳಗಾದ ಎಲೆಯನ್ನು ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ತೋರಿಸಿ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      },
      harvest_storage_market: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ${cropNote} (“${q}”):\n\n1. ಬೆಳೆ ಸರಿಯಾಗಿ ಪಕ್ವವಾದ ನಂತರ ಕೊಯ್ಲು ಮಾಡಿ, ಚೆನ್ನಾಗಿ ಒಣಗಿಸಿ ಶೇಖರಿಸಿ.\n2. ಮಾರಾಟಕ್ಕೆ ಮುನ್ನ ಸರ್ಕಾರಿ ಖರೀದಿ ಕೇಂದ್ರ ಅಥವಾ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.`,
        voice:
          'ಬೆಳೆ ಪಕ್ವವಾದ ಮೇಲೆ ಕೊಯ್ಲು ಮಾಡಿ ಚೆನ್ನಾಗಿ ಒಣಗಿಸಿ ಸಂಗ್ರಹಿಸಿ, ಮಾರಾಟಕ್ಕೆ ಮುನ್ನ ಮಾರುಕಟ್ಟೆ ದರ ಪರಿಶೀಲಿಸಿ.',
      },
      general: {
        screen: (q, cropNote) =>
          `ನಿಮ್ಮ ಸ್ವಂತ ಪ್ರಶ್ನೆ${cropNote} (“${q}”) ಸ್ವೀಕರಿಸಲಾಗಿದೆ:\n\n1. ಬೆಳೆ ಹಂತ ಮತ್ತು ಹೊಲದ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿ, ನಿಮ್ಮ ಸ್ಥಳೀಯ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ (1800-180-1551) ಮೂಲಕ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.\n2. ಕೆಳಗಿನ ಆಯ್ಕೆಗಳನ್ನು ಬಳಸಿ ಅಥವಾ ಮಾತನಾಡಿ/ಟೈಪ್ ಮಾಡಿ ಮತ್ತೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ.`,
        voice:
          'ನಿಮ್ಮ ಸ್ವಂತ ಪ್ರಶ್ನೆ ಅರ್ಥವಾಗಿದೆ. ಬೆಳೆ ಹಂತಕ್ಕೆ ತಕ್ಕಂತೆ ಕೃಷಿ ಅಧಿಕಾರಿಯ ಸಲಹೆ ಪಡೆಯಿರಿ. ಬೇಕಾದರೆ ಮತ್ತೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು.',
      },
    },
  },
  ml: {
    customBadge: 'സ്വന്തം ചോദ്യം',
    resumePrevPrefix: 'മുമ്പത്തെ വിഷയം തുടരുക',
    askAnotherOption: 'മറ്റൊരു ചോദ്യം ചോദിക്കുക',
    topics: {
      soil_testing: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. വളപ്രയോഗത്തിന് മുമ്പ് മണ്ണ് പരിശോധിക്കുന്നത് അനാവശ്യ ചെലവ് കുറയ്ക്കും.\n2. കൃഷിയിടത്തിലെ 5–6 സ്ഥലങ്ങളിൽ നിന്ന് മണ്ണ് ശേഖരിച്ച് കൃഷിഭവൻ മണ്ണ് പരിശോധനാ ലാബിൽ നൽകുക.\n3. മണ്ണ് പരിശോധനാ ഫലം അനുസരിച്ച് മാത്രം വളങ്ങൾ ഉപയോഗിക്കുക.`,
        voice:
          'കൃഷിയിടത്തിന്റെ പല ഭാഗങ്ങളിൽ നിന്ന് മണ്ണ് ശേഖരിച്ച് കൃഷിഭവനിൽ പരിശോധിച്ച് റിപ്പോർട്ട് അനുസരിച്ച് വളം നൽകുക.',
      },
      fertilizer_nutrients: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. വിളയുടെ വളർച്ചാ ഘട്ടവും മണ്ണിലെ ഈർപ്പവും നോക്കി വളം നൽകുന്നതാണ് സുരക്ഷിതം.\n2. കൃത്യമായ അളവിനായി കൃഷി ഓഫീസറുടെയോ കൃഷിഭവന്റെയോ നിർദ്ദേശം തേടുക.`,
        voice:
          'വിളയുടെ ഘട്ടവും മണ്ണു പരിശോധനയും അനുസരിച്ച് കൃഷി ഓഫീസറുടെ നിർദ്ദേശത്തോടെ വളപ്രയോഗം നടത്തുക.',
      },
      seeds_sowing: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. അംഗീകൃത കേന്ദ്രങ്ങളിൽ നിന്ന് ബില്ലോടെ ഗുണനിലവാരമുള്ള വിത്തുകൾ വാങ്ങുക.\n2. വിതയ്ക്കുന്നതിന് മുമ്പ് മുളയ്ക്കൽ ശേഷി പരിശോധിച്ച് കൃഷിഭവന്റെ നിർദ്ദേശപ്രകാരം വിത്തുപചാരം ചെയ്യുക.`,
        voice:
          'അംഗീകൃത വിത്തുകൾ ബില്ലോടെ വാങ്ങി മുളയ്ക്കൽ ശേഷി പരിശോധിച്ച ശേഷം കൃഷി ഓഫീസറുടെ നിർദ്ദേശപ്രകാരം നടുക.',
      },
      irrigation_drainage: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. മഴക്കാലത്ത് കൃഷിയിടത്തിൽ വെള്ളം കെട്ടിനിൽക്കാതെ നീർവാർച്ച ഉറപ്പാക്കുക.\n2. പൂവിടുന്ന ഘട്ടത്തിൽ ഈർപ്പം നിലനിർത്തുക; തുള്ളിനന സബ്സിഡിക്കായി കൃഷിഭവനുമായി ബന്ധപ്പെടുക.`,
        voice:
          'കൃഷിയിടത്തിൽ വെള്ളം കെട്ടിനിൽക്കാതെ നീർവാർച്ച ശരിയാക്കി ആവശ്യമായ ഘട്ടങ്ങളിൽ മാത്രം നനയ്ക്കുക.',
      },
      documents_helpline_status: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. ആധാർ, ബാങ്ക് പാസ്ബുക്ക്, ഭൂമി രേഖകൾ (അല്ലെങ്കിൽ പാട്ടക്കരാർ), കൃഷി തെളിവുകൾ എന്നിവ തയ്യാറാക്കി വെക്കുക.\n2. ഔദ്യോഗിക വിവരങ്ങൾക്ക് കൃഷിഭവൻ അല്ലെങ്കിൽ സൗജന്യ കിസാൻ കോൾ സെന്റർ 1800-180-1551 എന്ന നമ്പറിൽ വിളിക്കുക.`,
        voice:
          'ആധാർ, ബാങ്ക് പാസ്ബുക്ക്, ഭൂരേഖകൾ എന്നിവയുമായി കൃഷിഭവനിലോ 1800-180-1551 കിസാൻ ഹെൽപ്പ്‌ലൈനിലോ ബന്ധപ്പെടുക.',
      },
      spray_protection_safety: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. കൃഷിയിടം നേരിട്ട് പരിശോധിക്കാതെ രാസകീടനാശിനികളുടെ പേരോ അളവോ റൈതു മിത്ര നിർദ്ദേശിക്കുന്നില്ല.\n2. രോഗലക്ഷണമുള്ള ഇലയോ വ്യക്തമായ ഫോട്ടോയോ കൃഷി ഓഫീസറെ കാണിച്ച ശേഷം മാത്രം മരുന്ന് തളിക്കുക.`,
        voice:
          'അളവ് ഊഹിച്ച് രാസവസ്തുക്കൾ തളിക്കരുത്. ലക്ഷണമുള്ള ഇല കൃഷി ഓഫീസറെ കാണിച്ച ശേഷം നിർദ്ദേശം സ്വീകരിക്കുക.',
      },
      harvest_storage_market: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ ചോദ്യത്തിന്${cropNote} (“${q}”):\n\n1. വിളവ് നന്നായി മൂപ്പെത്തിയ ശേഷം കൊയ്തെടുത്ത് നന്നായി ഉണക്കി സൂക്ഷിക്കുക.\n2. വിൽപ്പനയ്ക്ക് മുമ്പ് സർക്കാർ സംഭരണ കേന്ദ്രങ്ങളിലോ വിപണിയിലോ വില പരിശോധിക്കുക.`,
        voice:
          'വിളവ് മൂപ്പെത്തിയ ശേഷം കൊയ്ത് നന്നായി ഉണക്കി സൂക്ഷിക്കുകയും സർക്കാർ സംഭരണ നിരക്കുകൾ പരിശോധിക്കുകയും ചെയ്യുക.',
      },
      general: {
        screen: (q, cropNote) =>
          `നിങ്ങളുടെ സ്വന്തം ചോദ്യം${cropNote} (“${q}”) മനസ്സിലായി:\n\n1. വിളയുടെ ഘട്ടവും കൃഷിയിടത്തിലെ സാഹചര്യവും വിലയിരുത്തി കൃഷിഭവൻ / കൃഷി ഓഫീസർ അല്ലെങ്കിൽ 1800-180-1551 വഴി കൃത്യമായ നിർദ്ദേശം ഉറപ്പാക്കുക.\n2. താഴെയുള്ള ഓപ്ഷനുകൾ തിരഞ്ഞെടുക്കുകയോ സംസാരിച്ച് / ടൈപ്പ് ചെയ്ത് അടുത്ത ചോദ്യം ചോദിക്കുകയോ ചെയ്യാം.`,
        voice:
          'നിങ്ങളുടെ ചോദ്യം മനസ്സിലായി. കൃഷി ഓഫീസറുടെയോ കൃഷിഭവന്റെയോ സഹായം ഉറപ്പാക്കുക. മറ്റൊരു ചോദ്യം വേണമെങ്കിലും ചോദിക്കാം.',
      },
    },
  },
};

export function detectCustomTopic(text = '') {
  const lower = text.toLowerCase();
  for (const def of CUSTOM_TOPIC_DEFS) {
    if (def.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return def.id;
    }
  }
  return null;
}

export function hasCustomQuestionIntent(rawText = '') {
  const cleaned = rawText.trim();
  if (!cleaned) return false;
  return Boolean(QUESTION_CUE_REGEX.test(cleaned) || detectCustomTopic(cleaned));
}

export function getCustomQuestionLabels(languageId = 'en') {
  return CUSTOM_LOCALES[languageId] || CUSTOM_LOCALES.en;
}

export function buildCustomQuestionTurn({
  farmerMessage,
  conversationHistory = [],
  languageId = 'en',
  regionId = 'coastal',
  intent,
  secondaryIntents = [],
  priorFlowLabel = '',
}) {
  const cleaned = (farmerMessage || '').trim();
  const pack = getAssistantLocalePack(languageId);
  const customPack = getCustomQuestionLabels(languageId);
  const topicId = detectCustomTopic(cleaned) || 'general';
  const topicTemplate = customPack.topics[topicId] || customPack.topics.general;

  // Pick up any crop context either in this question or earlier turns
  const allTurns = [...conversationHistory, { question: cleaned }];
  let matchedCrop = null;
  for (let i = allTurns.length - 1; i >= 0; i -= 1) {
    const norm = normalizeRegionalExpressions(allTurns[i]?.question || '', languageId, regionId);
    const found = CROP_DEFS.find((def) =>
      def.keywords.some((kw) => norm.includes(kw.toLowerCase()))
    );
    if (found) {
      matchedCrop = getCropLabel(found, languageId);
      break;
    }
  }

  const cropNote = matchedCrop
    ? languageId === 'en'
      ? ` about ${matchedCrop}`
      : ` (${matchedCrop})`
    : '';

  const screenText = formatTextInRegionalSlang(
    topicTemplate.screen(cleaned, cropNote),
    languageId,
    regionId
  );

  const linkGroup =
    topicId === 'documents_helpline_status' ? 'compensation' : 'agri';
  const links =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en)[linkGroup] || [];

  const options = [];
  if (priorFlowLabel) {
    options.push(`${customPack.resumePrevPrefix}: ${priorFlowLabel}`);
  }
  options.push(...pack.completionOptions);

  const lastSummary =
    conversationHistory[conversationHistory.length - 1]?.collectedSummary || {};

  return {
    languageId,
    regionId,
    originalTranscript: cleaned,
    intent,
    secondaryIntents,
    text: screenText,
    voiceText: topicTemplate.voice,
    speakingStyle:
      topicId === 'spray_protection_safety'
        ? SPEECH_STYLES.CAUTIOUS
        : SPEECH_STYLES.FRIENDLY,
    cropLabel: matchedCrop || customPack.customBadge,
    options,
    links,
    collectedSummary: {
      ...lastSummary,
      ...(matchedCrop ? { crop: matchedCrop } : {}),
    },
    isCustomQuestion: true,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

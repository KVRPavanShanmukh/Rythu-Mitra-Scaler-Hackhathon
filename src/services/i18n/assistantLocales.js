/**
 * Language-specific Conversational Packs for the Unified Agricultural Engine.
 *
 * All five languages (`en`, `te`, `ta`, `kn`, `ml`) drive ONE common conversation state
 * machine in `agriAssistant.js`. Each pack supplies culturally natural phrasing for empathy,
 * questions, reassurance, caution, and verified public government portal links.
 */

import { normalizeLanguageId } from './languageConfig.js';
import { getRegionMeta } from './regionalVocabulary.js';

export const CROP_DEFS = [
  {
    id: 'paddy',
    labels: {
      en: 'Paddy',
      te: 'వరి',
      ta: 'நெற்பயிர்',
      kn: 'ಭತ್ತ',
      ml: 'നെൽകൃഷി',
    },
    keywords: [
      'paddy',
      'rice',
      'వరి',
      'వడ్లు',
      'వరిచేను',
      'వరిపైరు',
      'నారుమడి',
      'ధాన్యం',
      'நெற்பயிர்',
      'நெல்',
      'நெல்லு',
      'ಭತ್ತ',
      'ಬತ್ತ',
      'ಗದ್ದೆ',
      'നെൽകൃഷി',
      'നെൽ',
      'നെല്ല്',
    ],
  },
  {
    id: 'chilli',
    labels: {
      en: 'Chilli',
      te: 'మిర్చి',
      ta: 'மிளகாய்',
      kn: 'ಮೆಣಸಿನಕಾಯಿ',
      ml: 'പച്ചമുളക്',
    },
    keywords: [
      'chilli',
      'chili',
      'mirchi',
      'మిర్చి',
      'మిరప',
      'మిరపకాయ',
      'మిరపతోట',
      'மிளகாய்',
      'மிளகா',
      'ಮೆಣಸಿನಕಾಯಿ',
      'ಮೆಣಸು',
      'ಪച്ചമുളക്',
      'മുളക്',
    ],
  },
  {
    id: 'cotton',
    labels: {
      en: 'Cotton',
      te: 'పత్తి',
      ta: 'பருத்தி',
      kn: 'ಹತ್ತಿ',
      ml: 'പരുത്തി',
    },
    keywords: [
      'cotton',
      'పత్తి',
      'పత్తిచేను',
      'పత్తిపంట',
      'పత్తి కాయలు',
      'பருத்தி',
      'பஞ்சு',
      'ಹತ್ತಿ',
      'പരുത്തി',
    ],
  },
  {
    id: 'maize',
    labels: {
      en: 'Maize',
      te: 'మొక్కజొన్న',
      ta: 'மக்காச்சோளம்',
      kn: 'ಮೆಕ್ಕೆಜೋಳ',
      ml: 'ചോളം',
    },
    keywords: [
      'maize',
      'corn',
      'మొక్కజొన్న',
      'మొక్క జొన్న',
      'జొన్న',
      'மக்காச்சோளம்',
      'சோளம்',
      'ಮೆಕ್ಕೆಜೋಳ',
      'ಚೋಳ',
      'ചോളം',
    ],
  },
  {
    id: 'groundnut',
    labels: {
      en: 'Groundnut',
      te: 'వేరుశనగ',
      ta: 'வேர்க்கடலை',
      kn: 'ಶೇಂಗಾ',
      ml: 'നിലക്കടല',
    },
    keywords: [
      'groundnut',
      'peanut',
      'వేరుశనగ',
      'వేరు శనగ',
      'చెనక్కాయ',
      'పల్లీ',
      'வேர்க்கடலை',
      'நிலக்கடலை',
      'மல்லாட்டை',
      'ಶೇಂಗಾ',
      'ನೆಲಗಡಲೆ',
      'ಸೇಂಗಾ',
      'നിലക്കടല',
      'കപ്പലണ്ടി',
    ],
  },
  {
    id: 'tomato',
    labels: {
      en: 'Tomato / Vegetables',
      te: 'టమాటా',
      ta: 'தக்காளி / காய்கறி',
      kn: 'ಟೊಮ್ಯಾಟೊ / ತರಕಾರಿ',
      ml: 'തക്കാളി / പച്ചക്കറി',
    },
    keywords: [
      'tomato',
      'vegetable',
      'టమాటా',
      'టమోటా',
      'టమాటో',
      'వంకాయ',
      'కూరగాయ',
      'தக்காளி',
      'காய்கறி',
      'ಟೊಮ್ಯಾಟೊ',
      'ತರಕಾರಿ',
      'തക്കാളി',
      'പച്ചക്കറി',
    ],
  },
];

export const SYMPTOM_DEFS = [
  {
    id: 'spots-blight',
    labels: {
      en: 'Leaf spots / blight',
      te: 'ఆకులపై మచ్చలు',
      ta: 'இலைகளில் புள்ளிகள் / கருகல்',
      kn: 'ಎಲೆಗಳ ಮೇಲೆ ಚುಕ್ಕೆಗಳು',
      ml: 'ഇലകളിൽ പുള്ളികൾ / കരിച്ചിൽ',
    },
    keywords: [
      'spots',
      'spot',
      'blight',
      'rust',
      'పసుపు మచ్చలు',
      'పసుపు మచ్చ',
      'మచ్చలు',
      'మచ్చ',
      'అగ్గి',
      'తుప్పు',
      'బూడిద',
      'புள்ளிகள்',
      'புள்ளி',
      'கருகல்',
      'ಚುಕ್ಕೆಗಳು',
      'ಚುಕ್ಕೆ',
      'ಪುಳ್ಳಿ',
      'പുള്ളികൾ',
      'പുള്ളി',
    ],
  },
  {
    id: 'yellowing',
    labels: {
      en: 'Yellowing leaves',
      te: 'ఆకులు పసుపుగా మారడం',
      ta: 'இலைகள் மஞ்சள் நிறமாக மாறுதல்',
      kn: 'ಎಲೆಗಳು ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುವುದು',
      ml: 'ഇലകൾ മഞ്ഞളിക്കുന്നത്',
    },
    keywords: [
      'yellowing',
      'yellow',
      'పసుపు రంగులోకి',
      'పసుపు అవుతున్నాయి',
      'పసుపు రంగు',
      'పసుపు',
      'పచ్చ',
      'மஞ்சள்',
      'ಹಳದಿ',
      'മഞ്ഞനിറം',
      'മഞ്ഞ',
    ],
  },
  {
    id: 'stunted-growth',
    labels: {
      en: 'Poor / stunted growth',
      te: 'పెరుగుదల తక్కువగా ఉండటం',
      ta: 'பயிர் வளர்ச்சி குறைவு',
      kn: 'ಬೆಳೆ ಬೆಳವಣಿಗೆ ಕುಂಠಿತ',
      ml: 'വളർച്ച കുറവ്',
    },
    keywords: [
      'poor growth',
      'stunted',
      'not growing',
      'ఎదుగుదల తక్కువ',
      'పెరగడం లేదు',
      'సరిగా పెరగ',
      'ఎదగట్లే',
      'వளர்ச்சி இல்லை',
      'வளர்ச்சி குறைவு',
      'ಬೆಳವಣಿಗೆ ಕಡಿಮೆ',
      'വളർച്ച കുറവ്',
    ],
  },
  {
    id: 'curl-thrips',
    labels: {
      en: 'Leaf curling / mites / thrips',
      te: 'ఆకులు ముడుచుకోవడం',
      ta: 'இலை சுருட்டல் / பேன்',
      kn: 'ಎಲೆ ಮುದುಡುವಿಕೆ / ನುಸಿ',
      ml: 'ഇല ചുരുളൽ',
    },
    keywords: [
      'curl',
      'curling',
      'thrips',
      'mites',
      'ముడత',
      'ముడుచు',
      'తామర',
      'నల్లి',
      'తెల్లదోమ',
      'சுருட்டல்',
      'இலை சுருட்டல்',
      'ಮುದುಡುವಿಕೆ',
      'ನುಸಿ',
      'ഇല ചുരുളൽ',
    ],
  },
  {
    id: 'hopper-sucking',
    labels: {
      en: 'Sucking pests / hoppers',
      te: 'దోమపోటు / రసం పీల్చే పురుగులు',
      ta: 'சாறு உறிஞ்சும் பூச்சிகள் / தத்துப்பூச்சி',
      kn: 'ರಸ ಹೀರುವ ಕೀಟಗಳು / ಜಿಗಿ ಹುಳ',
      ml: 'നീരൂറ്റിക്കുടിക്കുന്ന പ്രാണികൾ / ചാഴി',
    },
    keywords: [
      'hopper',
      'whitefly',
      'sucking pest',
      'దోమపోటు',
      'దోమ పోటు',
      'సుడిదోమ',
      'దోమ',
      'రసం పీల్చు',
      'రసం పీల్చే',
      'தத்துப்பூச்சி',
      'சாறு உறிஞ்சும்',
      'ಜಿಗಿ',
      'ರಸ ಹೀರುವ',
      'ചാഴി',
      'നീരൂറ്റി',
    ],
  },
  {
    id: 'borer-worm',
    labels: {
      en: 'Insects / caterpillar / borer damage',
      te: 'పురుగుల సమస్య',
      ta: 'புழு / பூச்சி தாக்குதல்',
      kn: 'ಕೀಟ / ಹುಳ ಬಾಧೆ',
      ml: 'കീടബാധ / പുഴു ശല്യം',
    },
    keywords: [
      'insects',
      'pest',
      'pests',
      'worm',
      'worms',
      'borer',
      'caterpillar',
      'పురుగులు',
      'పురుగు',
      'కత్తెర',
      'లద్దె',
      'గులాబీ',
      'కాండం తొలుచు',
      'பூச்சி',
      'பூச்சிகள்',
      'புழு',
      'ಕೀಟ',
      'ಹುಳ',
      'ಕಾಯಿಕೊರಕ',
      'കീടം',
      'കീടബാധ',
      'പുഴു',
    ],
  },
  {
    id: 'wilt-rot',
    labels: {
      en: 'Wilting / drying / root rot',
      te: 'ఆకులు ఎండిపోవడం / వాడు తెగులు',
      ta: 'பயிர் வாடுதல் / காய்ந்து போதல் / அழுகல்',
      kn: 'ಬೆಳೆ ಬಾಡುವಿಕೆ / ಒಣಗುವಿಕೆ / ಕೊಳೆ ರೋಗ',
      ml: 'വാട്ടം / ഉണക്കം / ചീയൽ',
    },
    keywords: [
      'wilting',
      'wilt',
      'drying',
      'dry',
      'root rot',
      'rot',
      'వాడిపో',
      'వాడు',
      'ఎండిపోతున్నాయి',
      'ఎండిపో',
      'ఎండు',
      'కుళ్ళు',
      'వేరు కుళ్ళు',
      'வாடுகிறது',
      'வாடி',
      'காய்ந்து',
      'அழுகல்',
      'ಬಾಡುತ್ತಿದೆ',
      'ಒಣಗುತ್ತಿದೆ',
      'ಕೊಳೆ',
      'വാടുന്നു',
      'ഉണങ്ങുന്നു',
      'അഴുകൽ',
    ],
  },
];

export const OFFICIAL_LINKS_BY_LANGUAGE = {
  en: {
    compensation: [
      {
        title: 'Pradhan Mantri Fasal Bima Yojana (pmfby.gov.in)',
        description:
          'Check crop insurance enrollment status and official claim reporting procedures.',
        url: 'https://pmfby.gov.in/',
        type: 'guide',
      },
      {
        title: 'Ministry of Agriculture & Farmers Welfare (agriwelfare.gov.in)',
        description:
          'View national relief advisories, scheme updates, and official notifications.',
        url: 'https://agriwelfare.gov.in/',
        type: 'guide',
      },
      {
        title: 'Vikaspedia Farmer Schemes Portal (vikaspedia.in)',
        description:
          'Browse multilingual public information on agriculture welfare schemes and eligibility.',
        url: 'https://vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ],
    agri: [
      {
        title: 'ICAR Crop Science & Advisories (icar.org.in)',
        description:
          'Official research-backed crop protection and cultivation guidance.',
        url: 'https://icar.org.in/',
        type: 'guide',
      },
      {
        title: 'Vikaspedia Crop Production (vikaspedia.in)',
        description:
          'Practical crop care, pest scouting, and soil management information.',
        url: 'https://vikaspedia.in/agriculture/crop-production',
        type: 'guide',
      },
    ],
  },
  te: {
    compensation: [
      {
        title: 'AP వ్యవసాయ శాఖ పోర్టల్ (apagrisnet.gov.in)',
        description:
          'రాష్ట్ర ప్రభుత్వ పంట నష్టం ప్రకటనలు, రైతు సేవా కేంద్రం సూచనలు తనిఖీ చేయండి.',
        url: 'https://www.apagrisnet.gov.in/',
        type: 'guide',
      },
      {
        title: 'ప్రధానమంత్రి ఫసల్ బీమా యోజన (pmfby.gov.in)',
        description:
          'మీ పంట బీమా నమోదు స్థితి మరియు పంట నష్టం క్లెయిమ్ వివరాలను తనిఖీ చేయండి.',
        url: 'https://pmfby.gov.in/',
        type: 'guide',
      },
      {
        title: 'వికాస్‌పీడియా తెలుగు పథకాలు (te.vikaspedia.in)',
        description:
          'రైతుల కోసం ఉన్న ప్రభుత్వ పథకాలు మరియు అర్హత నియమాల గురించి తెలుగులో చదవండి.',
        url: 'https://te.vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ],
    agri: [
      {
        title: 'ఆచార్య ఎన్.జి. రంగా వ్యవసాయ విశ్వవిద్యాలయం (ANGRAU)',
        description:
          'ఆంధ్రప్రదేశ్ పంటల సస్యరక్షణ మరియు అధికారిక వ్యవసాయ సలహాలు చూడండి.',
        url: 'https://angrau.ac.in/',
        type: 'guide',
      },
      {
        title: 'వికాస్‌పీడియా / ICAR తెలుగు సమాచారం',
        description:
          'పంటల సాగు పద్ధతులు మరియు తెగుళ్ల నియంత్రణపై ప్రాథమిక సమాచారం చదవండి.',
        url: 'https://te.vikaspedia.in/agriculture/crop-production',
        type: 'guide',
      },
    ],
  },
  ta: {
    compensation: [
      {
        title: 'தமிழ்நாடு வேளாண்மைத் துறை (tnagrisnet.tn.gov.in)',
        description:
          'பயிர் சேத அறிவிப்புகள், வேளாண் உதவி மையத் தகவல்களைப் பார்க்கவும்.',
        url: 'https://www.tnagrisnet.tn.gov.in/',
        type: 'guide',
      },
      {
        title: 'பிரதம மந்திரி பயிர் காப்பீட்டுத் திட்டம் (pmfby.gov.in)',
        description:
          'பயிர் காப்பீடு பதிவு நிலை மற்றும் இழப்பீட்டு விண்ணப்ப விவரங்களைச் சரிபார்க்கவும்.',
        url: 'https://pmfby.gov.in/',
        type: 'guide',
      },
      {
        title: 'விகாஸ்பீடியா தமிழ் வேளாண் திட்டங்கள் (ta.vikaspedia.in)',
        description: 'அரசு நலத்திட்டங்கள் மற்றும் தகுதி விதிகளைத் தமிழில் படிக்கவும்.',
        url: 'https://ta.vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ],
    agri: [
      {
        title: 'தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழகம் (TNAU)',
        description: 'பயிர் பாதுகாப்பு மற்றும் சாகுபடி முறைகள் பற்றிய அதிகாரப்பூர்வ தகவல்கள்.',
        url: 'https://agritech.tnau.ac.in/',
        type: 'guide',
      },
      {
        title: 'விகாஸ்பீடியா பயிர் சாகுபடி வழிகாட்டி (ta.vikaspedia.in)',
        description: 'பயிர் பராமரிப்பு மற்றும் பூச்சி கட்டுப்பாடு குறித்த அடிப்படை தகவல்கள்.',
        url: 'https://ta.vikaspedia.in/agriculture/crop-production',
        type: 'guide',
      },
    ],
  },
  kn: {
    compensation: [
      {
        title: 'ರೈತ ಮಿತ್ರ ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆ (raitamitra.karnataka.gov.in)',
        description:
          'ಬೆಳೆ ಹಾನಿ ಪ್ರಕಟಣೆಗಳು, ಪರಿಹಾರ ಮತ್ತು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಮಾಹಿತಿ ಪರಿಶೀಲಿಸಿ.',
        url: 'https://raitamitra.karnataka.gov.in/',
        type: 'guide',
      },
      {
        title: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (pmfby.gov.in)',
        description:
          'ನಿಮ್ಮ ಬೆಳೆ ವಿಮೆ ನೋಂದಣಿ ಮತ್ತು ಪರಿಹಾರ ಕ್ಲೈಮ್ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
        url: 'https://pmfby.gov.in/',
        type: 'guide',
      },
      {
        title: 'ವಿಕಾಸ್‌ಪೀಡಿಯಾ ಕನ್ನಡ ಕೃಷಿ ಯೋಜನೆಗಳು (kn.vikaspedia.in)',
        description: 'ರೈತ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು ಮತ್ತು ಅರ್ಹತೆಯ ನಿಯಮಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಓದಿ.',
        url: 'https://kn.vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ],
    agri: [
      {
        title: 'ರೈತ ಮಿತ್ರ ಕರ್ನಾಟಕ ಕೃಷಿ ಸಲಹೆಗಳು',
        description: 'ಬೆಳೆ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಬೇಸಾಯ ಕ್ರಮಗಳ ಅಧಿಕೃತ ಮಾಹಿತಿ ನೋಡಿ.',
        url: 'https://raitamitra.karnataka.gov.in/',
        type: 'guide',
      },
      {
        title: 'ವಿಕಾಸ್‌ಪೀಡಿಯಾ ಕನ್ನಡ ಬೆಳೆ ಮಾಹಿತಿ (kn.vikaspedia.in)',
        description: 'ಬೆಳೆ ಪಾಲನೆ ಮತ್ತು ಕೀಟ ನಿಯಂತ್ರಣದ ಪ್ರಾಥಮಿಕ ಮಾರ್ಗದರ್ಶಿ ಓದಿ.',
        url: 'https://kn.vikaspedia.in/agriculture/crop-production',
        type: 'guide',
      },
    ],
  },
  ml: {
    compensation: [
      {
        title: 'കേരള കൃഷി വകുപ്പ് പോർട്ടൽ (keralaagriculture.gov.in)',
        description:
          'വിളനാശ സഹായ അറിയിപ്പുകളും കൃഷിഭവൻ നിർദ്ദേശങ്ങളും പരിശോധിക്കുക.',
        url: 'https://keralaagriculture.gov.in/',
        type: 'guide',
      },
      {
        title: 'പ്രധാനമന്ത്രി ഫസൽ ബീമാ യോജന (pmfby.gov.in)',
        description:
          'നിങ്ങളുടെ വിള ഇൻഷുറൻസ് സ്റ്റാറ്റസും നഷ്ടപരിഹാര വിവരങ്ങളും പരിശോധിക്കുക.',
        url: 'https://pmfby.gov.in/',
        type: 'guide',
      },
      {
        title: 'വികാസ്പീഡിയ മലയാളം കർഷക പദ്ധതികൾ (ml.vikaspedia.in)',
        description: 'സർക്കാർ കൃഷി പദ്ധതികളും അർഹതാ നിയമങ്ങളും മലയാളത്തിൽ വായിക്കുക.',
        url: 'https://ml.vikaspedia.in/agriculture/policies-and-schemes',
        type: 'guide',
      },
    ],
    agri: [
      {
        title: 'കേരള കാർഷിക സർവ്വകലാശാല (KAU)',
        description: 'വിള സംരക്ഷണവും കൃഷിരീതികളും സംബന്ധിച്ച ഔദ്യോഗിക വിവരങ്ങൾ.',
        url: 'https://kau.in/',
        type: 'guide',
      },
      {
        title: 'വികാസ്പീഡിയ മലയാളം കൃഷി മാർഗ്ഗരേഖ (ml.vikaspedia.in)',
        description: 'കൃഷി പരിപാലനവും കീടനിയന്ത്രണവും സംബന്ധിച്ച പ്രാഥമಿಕ വിവരങ്ങൾ.',
        url: 'https://ml.vikaspedia.in/agriculture/crop-production',
        type: 'guide',
      },
    ],
  },
};

export const ASSISTANT_LOCALE_PACKS = {
  en: {
    labels: {
      generalCrop: 'General Advice',
      lossTopic: 'Crop Loss Compensation',
      schemesTopic: 'Government Schemes',
      diseaseTopic: 'Crop Issue',
      agriGeneral: 'General Farming',
      assistantName: 'Rythu Mitra',
      localOfficerName: 'nearest Agriculture Office / Rythu Seva Kendra',
      otherAreaChip: 'Other area',
      otherCropChip: 'Other crop',
      otherAcresChip: 'Different acreage',
    },
    locationOptionsByRegion: {
      indian_english: [
        'Guntur / Vijayawada rural area',
        'Thanjavur / Madurai rural area',
        'Mandya / Mysuru rural area',
        'Palakkad / Thrissur area',
        'Other area',
      ],
    },
    cropOptions: ['Paddy', 'Chilli', 'Cotton', 'Maize', 'Groundnut', 'Other crop'],
    acresOptions: [
      '1 acre',
      '2 acres',
      '3 acres',
      '5 acres or more',
      'Different acreage',
    ],
    damageExtentOptions: [
      { key: 'complete', label: 'Entire crop is damaged', regex: /(entire crop|completely damaged|total loss)/i },
      { key: 'partial', label: 'Only part of the crop is damaged', regex: /(part of the crop|partial|half|some portion)/i },
      { key: 'submerged', label: 'Crop is submerged under water', regex: /(submerged|under water|waterlogged)/i },
      { key: 'unknown', label: 'Not sure of the damage extent yet', regex: /(not sure of the damage|extent yet)/i },
    ],
    timingOptions: [
      'Today',
      'Yesterday',
      'In the last 2–3 days',
      'Last week',
      'About a month ago',
      'Not sure',
    ],
    yesNoUnknownOptions: ['Yes', 'No', 'Not sure'],
    yesNoPattern: {
      yes: /\b(yes|insured|have insurance|enrolled)\b/i,
      no: /\b(no|not insured|no insurance|none)\b/i,
      unknown: /\b(not sure|don't know|unknown)\b/i,
    },
    insuranceQuestionMarker: 'Do you have crop insurance',
    customLocationPromptCue: 'exact village, mandal, or taluk',
    customCropPromptCue: 'Which crop was damaged',
    schemeTypes: [
      'Seed Subsidy',
      'Crop Insurance',
      'Farmer Financial Assistance',
      'Farm Equipment Subsidy',
    ],
    symptomQuickOptions: [
      'Leaves are turning yellow',
      'Spots on leaves',
      'Plant is wilting or drying',
      'Insects or pests visible',
    ],
    leafSpreadOptions: [
      'On lower older leaves',
      'On top young shoots',
      'Across the whole plant',
      'Leaves are curling',
    ],
    fieldConditionOptions: [
      'Soil is wet or waterlogged',
      'Soil is very dry',
      'Tiny insects under leaves',
      'Not sure',
    ],
    completionOptions: [
      'Yes, I need more information',
      'Show official websites',
      'No, thank you',
    ],
    moreInfoOptions: [
      'What documents should I carry?',
      'Show official websites',
      'What should I ask the officer?',
      'No, thank you',
    ],
    saveToNotesOptions: ['Save to Notes', 'No need'],
    starterOptions: [
      'Leaf spots / yellowing / pests on crop',
      'Crop damage from rain or flood / compensation',
      'Government subsidies / farmer schemes',
    ],
    phrases: {
      emptyPrompt: 'Please speak or type your crop question in English.',
      starterText:
        "Hello! I'm Rythu Mitra.\nTell me what happened in your field or which scheme you want to check — we will take it step by step.",
      starterVoice:
        "Hello! I'm Rythu Mitra.\nTell me about your crop issue or the help you need.",
      compensationIntroFirst: (cropPrefix) =>
        `I'm really sorry to hear your ${cropPrefix}crop was damaged.\nLet's see how you can apply for government relief or insurance support.\n\nWhich district or area is your field in?`,
      compensationVoiceFirst: (cropPrefix) =>
        `I am sorry your ${cropPrefix}crop was damaged.\nLet us check what government relief options apply.\nWhich district or area is your farm in?`,
      compensationIntroFollow: 'Please choose your exact area.\n\nWhere is your farm located?',
      compensationVoiceFollow: 'One quick detail.\nWhich area is your field in?',
      askCustomLocation:
        'Please tell or type your exact village, mandal, or taluk name.',
      askCropForLoss: 'Got it. Which crop was damaged?',
      askCropForLossVoice: 'Okay.\nWhich crop was damaged?',
      askCustomCrop: 'Please tell or type the name of the damaged crop.',
      askAcres: (location, cropPrefix) =>
        `Okay, ${location}.\nAbout how many acres of ${cropPrefix}crop were affected?`,
      askCustomAcres:
        'Please tell or type how many acres were affected.',
      askExtent: (acres) =>
        `Got it, ${acres}.\nHow much of the crop was affected?`,
      askTiming: 'Understood.\nRoughly when did this crop damage happen?',
      askInsurance: (acres, cropLabel) =>
        acres && cropLabel
          ? `I have noted your ${acres} ${cropLabel} loss details. Next, let's check insurance coverage.\n\nDo you have crop insurance?`
          : 'Do you have crop insurance?',
      askInsuranceVoice: (acres, cropLabel) =>
        acres && cropLabel
          ? `Got your ${acres} ${cropLabel} loss details.\nDo you have crop insurance?`
          : 'Do you have crop insurance?',
      insuranceNoteYes:
        'Since you have crop insurance, report the damage immediately to both your insurer/bank and your local Agriculture Officer.',
      insuranceNoteUnknown:
        'Check at your local Agriculture Office or Rythu Seva Kendra whether your crop was enrolled under e-Crop or a bank crop loan.',
      insuranceNoteNo:
        'Even without crop insurance, check with your Agriculture and Revenue officers about state disaster relief registration.',
      compensationFinalScreen: (
        state,
        insuranceGuidance,
        hasDiseaseSecondary
      ) =>
        `Based on your ${state.location} report (${state.acres} of ${state.crop.label}), here are safe, practical next steps:\n\n` +
        '1. Where to go: Visit your nearest Agriculture Extension Office / Village Secretariat / Rythu Seva Kendra, or meet your Mandal Agriculture / Revenue Officer.\n' +
        '2. What to ask: Ask whether your crop is recorded in e-Crop / revenue crop records and when field loss inspection will take place.\n' +
        `3. Insurance step: ${insuranceGuidance}\n` +
        '4. Documents to carry: Aadhaar card, bank passbook, land record / pattadar passbook, and clear photos of the damaged field.\n\n' +
        'Important: Exact compensation amounts, eligibility rules, and deadlines depend strictly on official government notifications and field inspection.' +
        (hasDiseaseSecondary
          ? '\n\nIf you also want basic care for leaf spots, ask separately about leaf symptoms next.'
          : '') +
        '\n\nWould you like any more information on this?',
      compensationFinalVoice:
        'I have listed the exact steps and documents on your screen.\nPlease visit your nearest Agriculture or Revenue office soon to verify your crop record and request field inspection.\nWould you like any more information?',
      schemeAskType: (cropPrefix) =>
        `${cropPrefix}Which government scheme or subsidy would you like to check?`,
      schemeFinalScreen: (selectedSchemeType, regionLabel) =>
        `${selectedSchemeType} details depend on current official notifications and district rules in ${regionLabel}. I cannot guarantee exact subsidy percentages or dates in advance.\n\n` +
        'Recommended steps:\n' +
        '1. Contact your nearest Agriculture Office / Rythu Seva Kendra.\n' +
        '2. Carry Aadhaar, land passbook, bank passbook, and crop registration details.\n' +
        '3. Confirm the current application window directly with the officer.\n\n' +
        'Would you like any more information on this?',
      schemeFinalVoice: (selectedSchemeType) =>
        `${selectedSchemeType} eligibility and deadlines depend on current official orders.\nCheck with your nearest Agriculture Office and confirm when applications are open.\nWould you like more information?`,
      diseaseAskCrop:
        'I understand you noticed a crop issue. Which crop are you growing so I can guide you better?',
      diseaseAskSymptom: (cropLabel) =>
        `What change do you notice on your ${cropLabel} crop?`,
      diseaseAskSpread: (cropLabel, symptomLabel) =>
        `I see — ${symptomLabel} on your ${cropLabel}.\nQuick question: where on the plant do you see this most?`,
      diseaseAskCondition:
        'Got it.\nHow does the soil and underside of the leaves look right now?',
      diseaseFinalScreen: (cropLabel, symptomLabel, spread, fieldCondition) =>
        `For your ${cropLabel} (${symptomLabel}, ${spread}, ${fieldCondition}), start with these safe first steps:\n\n` +
        '1. Water balance: Drain standing excess water if the soil is waterlogged; if dry, give a light irrigation during cool morning or evening hours.\n' +
        '2. Field hygiene: Gently remove and dispose of severely damaged leaves outside the field and clear heavy weeds.\n' +
        '3. Officer verification: Do not spray random chemicals—take an affected leaf sample to your nearest Agriculture Officer or Kendra for exact diagnosis and safe recommended dosage.\n\n' +
        'Would you like more information on this?',
      diseaseFinalVoice:
        'Start safely by checking field drainage and separating heavily affected leaves.\nFor exact identification and safe spray dosage, please show a leaf sample to your nearest Agriculture Officer.\nWould you like any more information?',
      completionMoreScreen:
        'Sure! Tell me what else you want to know, or pick one of the options below.',
      completionMoreVoice: 'Sure!\nTell me what else you would like to check.',
      completionLinksScreen:
        'I have shown the verified official portal links below along with what you can check on each site.\n\nDo you need any more help on this topic?',
      completionLinksVoice:
        'I have put the official websites on your screen.\nWould you like any more help?',
      completionDocsScreen:
        'Keep these common documents ready when meeting your Agriculture or Revenue Officer:\n' +
        '1. Aadhaar card and bank passbook\n' +
        '2. Land ownership / lease record\n' +
        '3. Crop registration record and clear field photos\n\n' +
        'Would you like any more information?',
      completionDocsVoice:
        'Keep your Aadhaar, bank passbook, land record, and field photos ready.\nWould you like any more information?',
      completionAskOfficerScreen:
        'You can ask your local Agriculture / Revenue Officer:\n' +
        '1. Is my crop properly recorded for this season?\n' +
        '2. When will the field inspection happen?\n' +
        '3. Which official relief or subsidy applies under current rules?\n\n' +
        'Would you like any more information?',
      completionAskOfficerVoice:
        'Ask the officer to verify your crop record and tell you the inspection date.\nWould you like any more information?',
      completionAskSaveScreen:
        'Alright. Would you like me to save this conversation to your Notes?',
      completionAskSaveVoice:
        'Alright!\nWould you like to save this conversation to your Notes?',
      completionSavedScreen:
        'Your conversation has been saved to Notes.',
      completionSavedVoice:
        'Saved to your Notes! Come back anytime if you need help again.',
      completionDoneScreen:
        'Glad I could help! Tap Speak anytime when you need assistance. Thank you.',
      completionDoneVoice:
        'Thank you! Talk to me anytime your crop needs help.',
    },
  },

  te: {
    labels: {
      generalCrop: 'సాధారణ సలహా',
      lossTopic: 'పంట నష్టపరిహారం',
      schemesTopic: 'ప్రభుత్వ పథకాలు',
      diseaseTopic: 'పంట సమస్య',
      agriGeneral: 'సాధారణ వ్యవసాయం',
      assistantName: 'రైతు మిత్ర',
      localOfficerName: 'సమీప రైతు సేవా కేంద్రం (RSK)',
      otherAreaChip: 'ఇతర ప్రాంతం',
      otherCropChip: 'ఇతర పంట',
      otherAcresChip: 'వేరే విస్తీర్ణం',
    },
    locationOptionsByRegion: {
      coastal: [
        'విజయవాడ దగ్గర గన్నవరం',
        'విజయవాడ గ్రామీణ ప్రాంతం',
        'అమరావతి ప్రాంతం',
        'ఇతర ప్రాంతం',
      ],
      rayalaseema: [
        'అనంతపురం / ధర్మవరం ప్రాంతం',
        'కర్నూలు / నంద్యాల ప్రాంతం',
        'కడప / చిత్తూరు ప్రాంతం',
        'ఇతర ప్రాంతం',
      ],
      uttarandhra: [
        'శ్రీకాకుళం / పాలకొండ ప్రాంతం',
        'విజయనగరం గ్రామీణ ప్రాంతం',
        'అనకాపల్లి / విశాఖ గ్రామీణ ప్రాంతం',
        'ఇతర ప్రాంతం',
      ],
      telangana: [
        'వరంగల్ / హనుమకొండ ప్రాంతం',
        'నల్గొండ / సూర్యాపేట ప్రాంతం',
        'నిజామాబాద్ / కరీంనగర్ ప్రాంతం',
        'ఇతర ప్రాంతం',
      ],
      standard: [
        'విజయవాడ దగ్గర గన్నవరం',
        'విజయవాడ గ్రామీణ ప్రాంతం',
        'అమరావతి ప్రాంతం',
        'ఇతర ప్రాంతం',
      ],
    },
    cropOptions: ['వరి', 'మిర్చి', 'పత్తి', 'మొక్కజొన్న', 'వేరుశనగ', 'ఇతర పంట'],
    acresOptions: [
      '1 ఎకరం',
      '2 ఎకరాలు',
      '3 ఎకరాలు',
      '5 ఎకరాలు లేదా అంతకంటే ఎక్కువ',
      'వేరే విస్తీర్ణం',
    ],
    damageExtentOptions: [
      {
        key: 'complete',
        label: 'మొత్తం పంట నాశనమైంది',
        regex: /(మొత్తం పంట నాశనమైంది|మొత్తం పంట దెబ్బతింది|పూర్తి పంట దెబ్బతింది)/i,
      },
      {
        key: 'partial',
        label: 'కొంత భాగం మాత్రమే దెబ్బతింది',
        regex: /(కొంత భాగం మాత్రమే దెబ్బతింది|పాక్షికంగా|సగం|కొంత భాగం)/i,
      },
      {
        key: 'submerged',
        label: 'పంట నీటిలో మునిగిపోయింది',
        regex: /(పంట నీటిలో మునిగిపోయింది|నీటిలో మునిగి)/i,
      },
      {
        key: 'unknown',
        label: 'ఇంకా నష్టం ఎంత జరిగిందో తెలియదు',
        regex: /(ఇంకా నష్టం ఎంత జరిగిందో తెలియదు)/i,
      },
    ],
    timingOptions: [
      'ఈరోజు',
      'నిన్న',
      'గత 2-3 రోజుల్లో',
      'గత వారం',
      'ఒక నెల క్రితం',
      'ఖచ్చితంగా గుర్తులేదు',
    ],
    yesNoUnknownOptions: ['అవును', 'లేదు', 'తెలియదు'],
    yesNoPattern: {
      yes: /(అవును|ఉంది|చేయించాను|yes)/i,
      no: /(లేదు|చేయించలేదు|no)/i,
      unknown: /(తెలియదు|గుర్తులేదు|unknown)/i,
    },
    insuranceQuestionMarker: 'బీమా చేయించారా',
    customLocationPromptCue: 'మీ గ్రామం లేదా మండలం పేరు చెప్పండి',
    customCropPromptCue: 'ఏ పంట దెబ్బతింది',
    schemeTypes: [
      'విత్తన సబ్సిడీ',
      'పంట బీమా',
      'ఆర్థిక సహాయ పథకం',
      'యంత్ర పరికరాల సబ్సిడీ',
    ],
    symptomQuickOptions: [
      'ఆకులు పసుపుగా మారుతున్నాయి',
      'ఆకులపై మచ్చలు ఉన్నాయి',
      'మొక్క వాడిపోతోంది / ఎండిపోతోంది',
      'పురుగులు కనిపిస్తున్నాయి',
    ],
    leafSpreadOptions: [
      'కింది ఆకులపై',
      'పై చిగుర్ల ఆకులపై',
      'మొత్తం మొక్కపై',
      'ఆకులు ముడుచుకుంటున్నాయి',
    ],
    fieldConditionOptions: [
      'నేల తడిగా / నీరు నిల్వ ఉంది',
      'నేల బాగా ఎండిపోయి ఉంది',
      'ఆకుల కింద చిన్న పురుగులు ఉన్నాయి',
      'తెలియదు',
    ],
    completionOptions: [
      'అవును, మరింత సమాచారం కావాలి',
      'ప్రభుత్వ వెబ్సైట్లు చూపించండి',
      'లేదు, ధన్యవాదాలు',
    ],
    moreInfoOptions: [
      'అవసరమైన పత్రాలు ఏమిటి?',
      'ప్రభుత్వ వెబ్సైట్లు చూపించండి',
      'అధికారిని ఏమి అడగాలి?',
      'లేదు, ధన్యవాదాలు',
    ],
    saveToNotesOptions: ['నోట్స్లో సేవ్ చేయండి', 'అవసరం లేదు'],
    starterOptions: [
      'పంట ఆకులు / పురుగుల సమస్య',
      'వర్షం వల్ల పంట నష్టం / నష్టపరిహారం',
      'ప్రభుత్వ సబ్సిడీలు / పథకాలు',
    ],
    phrases: {
      emptyPrompt: 'దయచేసి మీ పంట సమస్య లేదా మీకు కావలసిన సమాచారాన్ని తెలుగులో చెప్పండి.',
      starterText:
        'నమస్కారం! నేను రైతు మిత్రను.\nమీ పంట గురించి ఏమైనా సందేహం ఉందా? చెప్పండి, కలిసి చూద్దాం.',
      starterVoice:
        'నమస్కారం! నేను రైతు మిత్రను.\nమీ పంట గురించి ఏమైనా సందేహం ఉందా? చెప్పండి, కలిసి చూద్దాం.',
      compensationIntroFirst: (cropPrefix) =>
        `అయ్యో! మీ ${cropPrefix}పంట దెబ్బతిందా? బాధగా ఉంది.\nసరే, మీకు ఏమైనా ప్రభుత్వ సహాయం అందే అవకాశం ఉందో చూద్దాం.\n\nమీరు ఏ ప్రాంతంలో ఉంటారు?`,
      compensationVoiceFirst: (cropPrefix) =>
        `అయ్యో! మీ ${cropPrefix}పంట దెబ్బతిందా? బాధగా ఉంది.\nసరే, మీకు ఏమైనా ప్రభుత్వ సహాయం అందే అవకాశం ఉందో చూద్దాం.\nమీరు ఏ ప్రాంతంలో ఉంటారు?`,
      compensationIntroFollow: 'సరే, మీ ఖచ్చితమైన ప్రాంతాన్ని ఎంచుకోండి.\n\nమీరు ఏ ప్రాంతంలో ఉంటారు?',
      compensationVoiceFollow: 'ఒక విషయం చెప్పండి.\nమీరు ఏ ప్రాంతంలో ఉంటారు?',
      askCustomLocation:
        'దయచేసి మీ ఖచ్చితమైన గ్రామం లేదా మండలం పేరు చెప్పండి లేదా టైప్ చేయండి.',
      askCropForLoss: 'సరే. ఏ పంట దెబ్బతింది?',
      askCropForLossVoice: 'సరే.\nఏ పంట దెబ్బతింది?',
      askCustomCrop: 'దయచేసి దెబ్బతిన్న పంట పేరు చెప్పండి లేదా టైప్ చేయండి.',
      askAcres: (location, cropPrefix) =>
        `సరే, ${location}.\nమీ ${cropPrefix}పంట ఎంత విస్తీర్ణంలో దెబ్బతింది?`,
      askCustomAcres:
        'దయచేసి మీ పంట ఎంత ఎకరాల్లో దెబ్బతిందో చెప్పండి లేదా టైప్ చేయండి.',
      askExtent: (acres) => `సరే, ${acres}.\nపంట ఎంతవరకు దెబ్బతింది?`,
      askTiming: 'అర్థమైంది.\nఈ నష్టం ఎప్పుడు జరిగింది?',
      askInsurance: (acres, cropLabel) =>
        acres && cropLabel
          ? `మీ ${acres} ${cropLabel} పంట నష్టం వివరాలు తీసుకున్నాను. ముందుగా మీ పంటకు బీమా ఉందో లేదో తెలుసుకుందాం.\n\nమీ పంటకు బీమా చేయించారా?`
          : 'మీ పంటకు బీమా చేయించారా?',
      askInsuranceVoice: (acres, cropLabel) =>
        acres && cropLabel
          ? `మీ ${acres} ${cropLabel} పంట వివరాలు తీసుకున్నాను.\nమీ పంటకు బీమా చేయించారా?`
          : 'మీ పంటకు బీమా చేయించారా?',
      insuranceNoteYes:
        'మీకు పంట బీమా ఉన్నందున, బీమా సంస్థకు మరియు వ్యవసాయ అధికారికి వెంటనే సమాచారం ఇవ్వండి.',
      insuranceNoteUnknown:
        'మీ పంటకు ఈ-క్రాప్ (e-Crop) లేదా బ్యాంక్ రుణం ద్వారా బీమా వర్తిస్తుందో లేదో రైతు సేవా కేంద్రంలో తనిఖీ చేయించుకోండి.',
      insuranceNoteNo:
        'బీమా లేకపోయినా, ప్రభుత్వ విపత్తు సహాయ నిబంధనల కింద పేరు నమోదు కోసం అధికారిని సంప్రదించండి.',
      compensationFinalScreen: (
        state,
        insuranceGuidance,
        hasDiseaseSecondary
      ) =>
        `మీ ${state.location} ప్రాంతంలోని ${state.acres} ${state.crop.label} పంట నష్టం వివరాల ఆధారంగా మీరు వెంటనే చేయవలసినవి:\n\n` +
        '1. ఎక్కడికి వెళ్లాలి: మీ సమీప రైతు సేవా కేంద్రం (RSK), మండల వ్యవసాయ అధికారి (MAO) లేదా గ్రామ రెవెన్యూ అధికారి (VRO) వద్దకు వెళ్లండి.\n' +
        '2. అధికారిని ఏమి అడగాలి: "నా పంట ఈ-క్రాప్‌ (e-Crop)లో నమోదై ఉందా?", "క్షేత్ర స్థాయి నష్ట అంచనా ఎప్పుడు చేస్తారు?" అని అడగండి.\n' +
        `3. బీమా సమాచారం: ${insuranceGuidance}\n` +
        '4. తీసుకెళ్లాల్సిన పత్రాలు: ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, బ్యాంక్ పాస్‌బుక్ మరియు దెబ్బతిన్న పొలం ఫోటోలు.\n\n' +
        'గమనిక: నష్టపరిహారం మొత్తం మరియు అర్హత ప్రభుత్వ నిబంధనలు, అధికారిక పరిశీలనపై ఆధారపడి ఉంటాయి.' +
        (hasDiseaseSecondary
          ? '\n\nఅలాగే మీరు చెప్పిన ఆకుల మచ్చల గురించి విడిగా సలహా కావాలంటే, ఈ తర్వాత ఆకుల మచ్చల గురించి అడగండి.'
          : '') +
        '\n\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      compensationFinalVoice:
        'సరే! మీరు చెప్పిన వివరాల ఆధారంగా తదుపరి చేయాల్సిన పనులు తెరపై ఇచ్చాను.\nవెంటనే సమీప రైతు సేవా కేంద్రాన్ని కలిసి, ఈ-క్రాప్ మరియు పొలం పరిశీలన గురించి అడగండి.\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      schemeAskType: (cropPrefix) =>
        `${cropPrefix}మీరు ఏ ప్రభుత్వ పథకం లేదా సబ్సిడీ గురించి తెలుసుకోవాలనుకుంటున్నారు?`,
      schemeFinalScreen: (selectedSchemeType, regionLabel) =>
        `${selectedSchemeType} వివరాలు ప్రస్తుత ప్రభుత్వ ఉత్తర్వులు మరియు జిల్లా నిబంధనలపై ఆధారపడి ఉంటాయి (${regionLabel}). నేను ఖచ్చితమైన సబ్సిడీ శాతం లేదా గడువు తేదీలను ముందే చెప్పలేను.\n\n` +
        'మీరు చేయవలసినవి:\n' +
        '1. మీ సమీప రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారిని సంప్రదించండి.\n' +
        '2. ఆధార్ కార్డు, పట్టాదారు పాస్‌బుక్, బ్యాంక్ పాస్‌బుక్ మరియు ఈ-క్రాప్ (e-Crop) వివరాలు సిద్ధంగా ఉంచుకోండి.\n' +
        '3. ప్రస్తుతం దరఖాస్తులు ఎప్పుడు, ఎలా స్వీకరిస్తున్నారో అధికారి వద్ద నిర్ధారించుకోండి.\n\n' +
        'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      schemeFinalVoice: (selectedSchemeType) =>
        `${selectedSchemeType} వివరాలు ప్రస్తుత ప్రభుత్వ నిబంధనలపై ఆధారపడి ఉంటాయి.\nసరైన సమాచారం కోసం సమీప రైతు సేవా కేంద్రాన్ని సంప్రదించండి.\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?`,
      diseaseAskCrop:
        'మీ పంట సమస్య గురించి అర్థమైంది. మరింత సరైన సలహా ఇవ్వడానికి దయచేసి మీ పంట పేరు చెప్పండి.',
      diseaseAskSymptom: (cropLabel) =>
        `${cropLabel} పంటలో మీకు ఏ మార్పు కనిపిస్తోంది?`,
      diseaseAskSpread: (cropLabel, symptomLabel) =>
        `అలానా? మీ ${cropLabel} పంటలో ${symptomLabel} కనిపిస్తున్నాయా?\nఒక చిన్న విషయం చెప్పండి. ఇది ఎక్కువగా మొక్కలో ఎక్కడ కనిపిస్తోంది?`,
      diseaseAskCondition:
        'అర్థమైంది.\nపొలంలో నేల పరిస్థితి మరియు ఆకుల అడుగు భాగం ఎలా ఉంది?',
      diseaseFinalScreen: (cropLabel, symptomLabel, spread, fieldCondition) =>
        `మీ ${cropLabel} పంట వివరాల ఆధారంగా (${symptomLabel}, ${spread}, ${fieldCondition}) ప్రాథమిక జాగ్రత్తలు:\n\n` +
        '1. పొలంలో ఎక్కువ నీరు నిల్వ ఉంటే బయటకు పంపండి; నేల ఎండిపోయి ఉంటే ఉదయం లేదా సాయంత్రం తేలికపాటి తడి ఇవ్వండి.\n' +
        '2. తీవ్రంగా దెబ్బతిన్న ఆకులను వేరు చేసి పొలం బయట పడేయండి మరియు కలుపు శుభ్రం చేయండి.\n' +
        '3. ఖచ్చితమైన నిర్ధారణ మరియు సురక్షిత మందు/ఎరువు మోతాదు కోసం సమీప రైతు సేవా కేంద్రం (RSK) లేదా స్థానిక వ్యవసాయ అధికారికి ఆకును చూపించండి.\n\n' +
        'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      diseaseFinalVoice:
        'సరే అండీ. పొలంలో నీటి నిల్వ లేకుండా చూసి, దెబ్బతిన్న ఆకులను వేరు చేయండి.\nఖచ్చితమైన మందు మోతాదు కోసం సమీప రైతు సేవా కేంద్రంలో ఆకును చూపించడం మంచిది.\nమీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      completionMoreScreen:
        'సరే అండీ. మీకు ఇంకా ఏ విషయం గురించి తెలుసుకోవాలనుకుంటున్నారో చెప్పండి లేదా కింద ఒక అంశాన్ని ఎంచుకోండి.',
      completionMoreVoice: 'సరే అండీ.\nమీకు ఇంకా ఏ సమాచారం కావాలో చెప్పండి.',
      completionLinksScreen:
        'అధికారిక ప్రభుత్వ వెబ్సైట్ల వివరాలు కింద ఇచ్చాను. ప్రతి వెబ్సైట్‌లో ఏమి చూడవచ్చో కూడా అక్కడే ఉంది.\n\nఈ విషయంపై ఇంకా ఏమైనా సహాయం కావాలా?',
      completionLinksVoice:
        'అధికారిక వెబ్సైట్ల వివరాలు తెరపై ఇచ్చాను.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      completionDocsScreen:
        'రైతు సేవా కేంద్రం (RSK) లేదా వ్యవసాయ అధికారిని కలిసేటప్పుడు సాధారణంగా ఈ పత్రాలు సిద్ధంగా ఉంచుకోవాలి:\n' +
        '1. ఆధార్ కార్డు మరియు బ్యాంక్ పాస్‌బుక్\n' +
        '2. పట్టాదారు పాస్‌బుక్ / భూమి రికార్డులు\n' +
        '3. ఈ-క్రాప్ (e-Crop) నమోదు వివరాలు మరియు పొలం ఫోటోలు\n\n' +
        'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      completionDocsVoice:
        'ఆధార్, బ్యాంక్ పాస్‌బుక్, భూమి రికార్డులు మరియు పొలం ఫోటోలు సిద్ధంగా ఉంచుకోండి.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      completionAskOfficerScreen:
        'మీరు రైతు సేవా కేంద్రం (RSK) లేదా మండల వ్యవసాయ అధికారిని ఈ ప్రశ్నలు అడగవచ్చు:\n' +
        '1. నా పంట ఈ-క్రాప్ (e-Crop)లో సరిగ్గా నమోదై ఉందా?\n' +
        '2. నా పొలంలో నష్ట అంచనా పరిశీలన ఎప్పుడు జరుగుతుంది?\n' +
        '3. ప్రస్తుత ప్రభుత్వ మార్గదర్శకాల ప్రకారం నాకు ఏ సహాయానికి అర్హత ఉంది?\n\n' +
        'మీకు ఈ విషయంపై ఇంకా ఏమైనా సమాచారం కావాలా?',
      completionAskOfficerVoice:
        'ఈ-క్రాప్ నమోదు మరియు పొలం పరిశీలన ఎప్పుడు ఉంటుందో అధికారిని అడగండి.\nఇంకా ఏమైనా సమాచారం కావాలా?',
      completionAskSaveScreen:
        'సరే. మీ సంభాషణను నోట్స్లో భద్రపరచుకోవాలనుకుంటున్నారా?',
      completionAskSaveVoice:
        'సరే!\nమీ సంభాషణను నోట్స్లో భద్రపరచుకోవాలనుకుంటున్నారా?',
      completionSavedScreen: 'మీ సంభాషణ నోట్స్లో విజయవంతంగా సేవ్ అయింది.',
      completionSavedVoice:
        'సరే! మీ సంభాషణను నోట్స్లో భద్రపరిచాను.\nఇంకా ఏమైనా సహాయం కావాలంటే ఎప్పుడైనా అడగండి.',
      completionDoneScreen:
        'సరే అండీ! మీకు ఎప్పుడైనా సహాయం కావాలంటే మళ్లీ మాట్లాడండి. ధన్యవాదాలు.',
      completionDoneVoice:
        'సరే అండీ! మళ్లీ సహాయం కావాలంటే ఎప్పుడైనా మాట్లాడండి.\nధన్యవాదాలు!',
    },
  },

  ta: {
    labels: {
      generalCrop: 'பொது ஆலோசனை',
      lossTopic: 'பயிர் இழப்பீடு / நிவாரணம்',
      schemesTopic: 'அரசு திட்டங்கள்',
      diseaseTopic: 'பயிர் பிரச்சனை',
      agriGeneral: 'பொது வேளாண்மை',
      assistantName: 'ரைது மித்ரா',
      localOfficerName: 'அருகிலுள்ள வேளாண் விரிவாக்க மையம் / VAO',
      otherAreaChip: 'மற்ற பகுதி',
      otherCropChip: 'மற்ற பயிர்',
      otherAcresChip: 'வேறு பரப்பளவு',
    },
    locationOptionsByRegion: {
      chennai_north: [
        'காஞ்சிபுரம் / திருவள்ளூர் பகுதி',
        'வேலூர் / கடலூர் பகுதி',
        'விழுப்புரம் கிராமப் பகுதி',
        'மற்ற பகுதி',
      ],
      kongu: [
        'கோயம்புத்தூர் / திருப்பூர் பகுதி',
        'ஈரோடு / சேலம் பகுதி',
        'நாமக்கல் பகுதி',
        'மற்ற பகுதி',
      ],
      madurai_south: [
        'தஞ்சாவூர் / டெல்டா பகுதி',
        'மதுரை / தேனி பகுதி',
        'திருநெல்வேலி / திண்டுக்கல் பகுதி',
        'மற்ற பகுதி',
      ],
    },
    cropOptions: ['நெற்பயிர்', 'மிளகாய்', 'பருத்தி', 'மக்காச்சோளம்', 'வேர்க்கடலை', 'மற்ற பயிர்'],
    acresOptions: [
      '1 ஏக்கர்',
      '2 ஏக்கர்',
      '3 ஏக்கர்',
      '5 ஏக்கர் அல்லது அதற்கு மேல்',
      'வேறு பரப்பளவு',
    ],
    damageExtentOptions: [
      { key: 'complete', label: 'முழுப் பயிரும் சேதமடைந்துள்ளது', regex: /(முழு|முழுவதும்|முற்றிலும்)/i },
      { key: 'partial', label: 'பகுதியளவு மட்டும் சேதம்', regex: /(பகுதியளவு|பாதி|சில பகுதி)/i },
      { key: 'submerged', label: 'பயிர் நீரில் மூழ்கியுள்ளது', regex: /(நீரில் மூழ்கி|தண்ணீரில்)/i },
      { key: 'unknown', label: 'சேத அளவு இன்னும் தெரியவில்லை', regex: /(தெரியவில்லை|இன்னும்)/i },
    ],
    timingOptions: [
      'இன்று',
      'நேற்று',
      'கடந்த 2–3 நாட்களில்',
      'கடந்த வாரம்',
      'ஒரு மாதம் முன்பு',
      'சரியாக நினைவில்லை',
    ],
    yesNoUnknownOptions: ['ஆம்', 'இல்லை', 'தெரியாது'],
    yesNoPattern: {
      yes: /(ஆம்|உள்ளது|செய்துள்ளேன்|yes)/i,
      no: /(இல்லை|செய்யவில்லை|no)/i,
      unknown: /(தெரியாது|நினைவில்லை|unknown)/i,
    },
    insuranceQuestionMarker: 'பயிர் காப்பீடு',
    customLocationPromptCue: 'கிராமம் அல்லது வட்டம் பெயரைக் கூறவும்',
    customCropPromptCue: 'எந்தப் பயிர் சேதமடைந்தது',
    schemeTypes: [
      'விதை மானியம்',
      'பயிர் காப்பீடு',
      'விவசாயி நிதி உதவித் திட்டம்',
      'வேளாண் இயந்திர மானியம்',
    ],
    symptomQuickOptions: [
      'இலைகள் மஞ்சளாக மாறுகின்றன',
      'இலைகளில் புள்ளிகள் உள்ளன',
      'பயிர் வாடுகிறது / காய்கிறது',
      'பூச்சிகள் தெரிகின்றன',
    ],
    leafSpreadOptions: [
      'கீழ் இலைகளில்',
      'மேல் குருத்து இலைகளில்',
      'முழுச் செடியிலும்',
      'இலைகள் சுருள்கின்றன',
    ],
    fieldConditionOptions: [
      'மண் ஈரமாக / நீர் தேங்கியுள்ளது',
      'மண் மிகவும் காய்ந்துள்ளது',
      'இலைக்கு அடியில் சிறிய பூச்சிகள்',
      'தெரியாது',
    ],
    completionOptions: [
      'ஆம், மேலும் தகவல் வேண்டும்',
      'அரசு இணையதளங்களைக் காட்டு',
      'வேண்டாம், நன்றி',
    ],
    moreInfoOptions: [
      'என்ன ஆவணங்கள் எடுத்துச் செல்ல வேண்டும்?',
      'அரசு இணையதளங்களைக் காட்டு',
      'அதிகாரியிடம் என்ன கேட்க வேண்டும்?',
      'வேண்டாம், நன்றி',
    ],
    saveToNotesOptions: ['குறிப்புகளில் சேமி', 'தேவையில்லை'],
    starterOptions: [
      'பயிர் இலை நோய் / பூச்சி பிரச்சனை',
      'மழை அல்லது வெள்ளத்தால் பயிர் சேதம் / நிவாரணம்',
      'அரசு மானியம் / நலத்திட்டங்கள்',
    ],
    phrases: {
      emptyPrompt: 'உங்கள் பயிர் கேள்வியை தமிழில் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
      starterText:
        'வணக்கம்! நான் உங்கள் ரைது மித்ரா.\nஉங்கள் வயலில் என்ன பிரச்சனை அல்லது எந்தத் திட்டம் பற்றித் தெரிய வேண்டும்? சொல்லுங்கள், சேர்ந்து பார்ப்போம்.',
      starterVoice:
        'வணக்கம்! நான் ரைது மித்ரா.\nஉங்கள் பயிர் பற்றி என்ன உதவி தேவை என்று சொல்லுங்கள்.',
      compensationIntroFirst: (cropPrefix) =>
        `வருத்தமாக உள்ளது! உங்கள் ${cropPrefix}பயிர் சேதமடைந்துவிட்டதா?\nசரி, அரசு நிவாரணம் அல்லது காப்பீட்டு உதவி கிடைக்குமா என்று பார்ப்போம்.\n\nநீங்கள் எந்தப் பகுதியில் இருக்கிறீர்கள்?`,
      compensationVoiceFirst: (cropPrefix) =>
        `அய்யோ, உங்கள் ${cropPrefix}பயிர் சேதமானது கேட்க வருத்தமாக உள்ளது.\nஅரசு உதவிக்கு என்ன செய்யலாம் என்று பார்ப்போம்.\nநீங்கள் எந்தப் பகுதியில் இருக்கிறீர்கள்?`,
      compensationIntroFollow: 'உங்கள் பகுதியைத் தேர்ந்தெடுக்கவும்.\n\nஉங்கள் வயல் எந்தப் பகுதியில் உள்ளது?',
      compensationVoiceFollow: 'ஒரு சின்ன விவரம்.\nஉங்கள் வயல் எந்தப் பகுதியில் உள்ளது?',
      askCustomLocation:
        'உங்கள் கிராமம் அல்லது வட்டம் பெயரைக் கூறவும் அல்லது தட்டச்சு செய்யவும்.',
      askCropForLoss: 'சரி. எந்தப் பயிர் சேதமடைந்தது?',
      askCropForLossVoice: 'சரி.\nஎந்தப் பயிர் சேதமடைந்தது?',
      askCustomCrop: 'சேதமடைந்த பயிரின் பெயரைக் கூறவும் அல்லது தட்டச்சு செய்யவும்.',
      askAcres: (location, cropPrefix) =>
        `சரி, ${location}.\nஉங்கள் ${cropPrefix}பயிர் எத்தனை ஏக்கரில் சேதமடைந்துள்ளது?`,
      askCustomAcres: 'எத்தனை ஏக்கர் பாதிக்கப்பட்டுள்ளது என்று கூறவும்.',
      askExtent: (acres) => `சரி, ${acres}.\nபயிர் எந்த அளவுக்குப் பாதிக்கப்பட்டுள்ளது?`,
      askTiming: 'புரிந்தது.\nஇந்த சேதம் எப்போது ஏற்பட்டது?',
      askInsurance: (acres, cropLabel) =>
        acres && cropLabel
          ? `உங்கள் ${acres} ${cropLabel} சேத விவரங்களை குறித்துக்கொண்டேன். முதலில் காப்பீடு உள்ளதா எனப் பார்ப்போம்.\n\nபயிர் காப்பீடு செய்துள்ளீர்களா?`
          : 'பயிர் காப்பீடு செய்துள்ளீர்களா?',
      askInsuranceVoice: (acres, cropLabel) =>
        acres && cropLabel
          ? `உங்கள் ${acres} ${cropLabel} விவரங்களைப் பதிவு செய்துவிட்டேன்.\nபயிர் காப்பீடு செய்துள்ளீர்களா?`
          : 'பயிர் காப்பீடு செய்துள்ளீர்களா?',
      insuranceNoteYes:
        'பயிர் காப்பீடு இருப்பதால், காப்பீட்டு நிறுவனத்திற்கும் வேளாண் அதிகாரிக்கும் உடனே தகவல் தெரிவிக்கவும்.',
      insuranceNoteUnknown:
        'வங்கிக் கடன் அல்லது அடங்கல் பதிவில் காப்பீடு சேர்க்கப்பட்டுள்ளதா என்பதை வேளாண் அலுவலகத்தில் சரிபார்க்கவும்.',
      insuranceNoteNo:
        'காப்பீடு இல்லாவிட்டாலும், அரசு பேரிடர் நிவாரணப் பட்டியலில் பதிவு செய்ய கிராம நிர்வாக அலுவலர் (VAO) / வேளாண் அதிகாரியை அணுகவும்.',
      compensationFinalScreen: (
        state,
        insuranceGuidance,
        hasDiseaseSecondary
      ) =>
        `${state.location} பகுதியில் உள்ள ${state.acres} ${state.crop.label} சேதத்திற்கான அடுத்தகட்ட நடவடிக்கைகள்:\n\n` +
        '1. எங்கு செல்ல வேண்டும்: அருகிலுள்ள வேளாண் விரிவாக்க மையம் (AEC), வட்டார வேளாண் அதிகாரி அல்லது கிராம நிர்வாக அலுவலரை (VAO) அணுகவும்.\n' +
        '2. என்ன கேட்க வேண்டும்: "என் பயிர் அடங்கலில் சரியாகப் பதிவாகியுள்ளதா?", "கள ஆய்வு எப்போது நடைபெறும்?" என்று கேளுங்கள்.\n' +
        `3. காப்பீடு தகவல்: ${insuranceGuidance}\n` +
        '4. எடுத்துச் செல்ல வேண்டிய ஆவணங்கள்: ஆதார் அட்டை, வங்கி கணக்குப் புத்தகம், பட்டா / சிட்டா நகல் மற்றும் சேதமடைந்த வயலின் புகைப்படங்கள்.\n\n' +
        'குறிப்பு: இழப்பீட்டுத் தொகை மற்றும் தகுதி அரசு அரசாணைகளையும் கள ஆய்வையும் பொறுத்தே அமையும்.' +
        (hasDiseaseSecondary
          ? '\n\nஇலை புள்ளிகள் குறித்து தனியாக ஆலோசனை வேண்டுமானால், அடுத்து அதைக் கேளுங்கள்.'
          : '') +
        '\n\nஇதைப் பற்றி மேலும் தகவல் தேவையா?',
      compensationFinalVoice:
        'அடுத்ததாக நீங்கள் செய்ய வேண்டிய படிகளையும் ஆவணங்களையும் திரையில் கொடுத்துள்ளேன்.\nஉடனே அருகிலுள்ள வேளாண் அல்லது கிராம நிர்வாக அதிகாரியைச் சந்தித்து கள ஆய்வு குறித்து கேளுங்கள்.\nமேலும் தகவல் வேண்டுமா?',
      schemeAskType: (cropPrefix) =>
        `${cropPrefix}எந்த அரசு திட்டம் அல்லது மானியம் பற்றித் தெரிந்துகொள்ள விரும்புகிறீர்கள்?`,
      schemeFinalScreen: (selectedSchemeType, regionLabel) =>
        `${selectedSchemeType} விவரங்கள் தற்போதைய அரசு அறிவிப்புகளையும் மாவட்ட விதிகளையும் பொறுத்தது (${regionLabel}). சரியான மானிய அளவு அல்லது கடைசித் தேதியை முன்கூட்டியே உறுதியாகக் கூற முடியாது.\n\n` +
        'செய்ய வேண்டியவை:\n' +
        '1. அருகிலுள்ள வட்டார வேளாண் விரிவாக்க மையத்தைத் தொடர்பு கொள்ளவும்.\n' +
        '2. ஆதார், நில ஆவணம் (பட்டா/சிட்டா), வங்கிப் புத்தகம் தயாராக வைத்திருக்கவும்.\n' +
        '3. தற்போது விண்ணப்பம் திறந்துள்ளதா என்பதை அதிகாரியிடம் உறுதிப்படுத்தவும்.\n\n' +
        'இதைப் பற்றி மேலும் தகவல் தேவையா?',
      schemeFinalVoice: (selectedSchemeType) =>
        `${selectedSchemeType} விவரங்கள் தற்போதைய அரசு விதிகளைப் பொறுத்தது.\nசரியான தகவலுக்கு அருகிலுள்ள வேளாண் விரிவாக்க மையத்தை அணுகுங்கள்.\nமேலும் தகவல் வேண்டுமா?`,
      diseaseAskCrop:
        'பயிர் பிரச்சனை புரிந்தது. சரியான வழிகாட்டுதல் வழங்க எந்தப் பயிர் சாகுபடி செய்கிறீர்கள் என்று கூறவும்.',
      diseaseAskSymptom: (cropLabel) =>
        `${cropLabel} பயிரில் என்ன மாற்றம் தெரிகிறது?`,
      diseaseAskSpread: (cropLabel, symptomLabel) =>
        `சரி, ${cropLabel} பயிரில் ${symptomLabel} உள்ளதா?\nசெடியில் இது அதிகமாக எங்கே தெரிகிறது?`,
      diseaseAskCondition:
        'புரிந்தது.\nவயலில் மண்ணின் ஈரப்பதமும் இலையின் அடிப்பகுதியும் எப்படி உள்ளன?',
      diseaseFinalScreen: (cropLabel, symptomLabel, spread, fieldCondition) =>
        `${cropLabel} விவரங்களின் அடிப்படையில் (${symptomLabel}, ${spread}, ${fieldCondition}) முதற்கட்டப் பாதுகாப்பு நடவடிக்கைகள்:\n\n` +
        '1. நீர் மேலாண்மை: வயலில் அதிக தண்ணீர் தேங்கியிருந்தால் வடிக்கவும்; மிகவும் காய்ந்திருந்தால் காலை அல்லது மாலையில் லேசாகப் பாசனம் செய்யவும்.\n' +
        '2. வயல் சுத்தம்: அதிகம் பாதிக்கப்பட்ட இலைகளை அகற்றி வயலுக்கு வெளியே போடவும்; களைகளைச் சுத்தம் செய்யவும்.\n' +
        '3. அதிகாரி ஆலோசனை: துல்லியமான நோய் உறுதிப்படுத்தலுக்கும் பாதுகாப்பான மருந்து அளவுக்கும் பாதிக்கப்பட்ட இலையை வேளாண் அதிகாரியிடம் காட்டவும்.\n\n' +
        'இதைப் பற்றி மேலும் தகவல் தேவையா?',
      diseaseFinalVoice:
        'முதலில் வயலில் நீர் தேங்காமல் பார்த்து, அதிகம் பாதிக்கப்பட்ட இலைகளை அகற்றுங்கள்.\nசரியான மருந்து அளவுக்கு அருகிலுள்ள வேளாண் அதிகாரியிடம் இலையைக் காட்டுவது நல்லது.\nமேலும் தகவல் வேண்டுமா?',
      completionMoreScreen:
        'சரிங்க. இன்னும் எதைப் பற்றி அறிய விரும்புகிறீர்கள் என்பதைக் கேளுங்கள் அல்லது கீழே தேர்ந்தெடுக்கவும்.',
      completionMoreVoice: 'சரிங்க.\nஇன்னும் என்ன தகவல் வேண்டும் என்று சொல்லுங்கள்.',
      completionLinksScreen:
        'அதிகாரப்பூர்வ அரசு இணையதள இணைப்புகளைக் கீழே கொடுத்துள்ளேன்.\n\nஇந்தத் தகவலில் இன்னும் உதவி தேவையா?',
      completionLinksVoice:
        'அதிகாரப்பூர்வ இணையதள விவரங்களைத் திரையில் கொடுத்துள்ளேன்.\nமேலும் உதவி தேவையா?',
      completionDocsScreen:
        'வேளாண் அதிகாரி அல்லது VAO-வைச் சந்திக்கும்போது இவற்றை எடுத்துச் செல்லவும்:\n' +
        '1. ஆதார் அட்டை & வங்கிப் புத்தகம்\n' +
        '2. பட்டா / சிட்டா நில ஆவணங்கள்\n' +
        '3. பயிர் பதிவு விவரம் & வயல் புகைப்படங்கள்\n\n' +
        'மேலும் தகவல் தேவையா?',
      completionDocsVoice:
        'ஆதார், வங்கிப் புத்தகம், நில ஆவணங்கள் மற்றும் வயல் புகைப்படங்களைத் தயாராக வைத்திருங்கள்.\nமேலும் தகவல் தேவையா?',
      completionAskOfficerScreen:
        'நீங்கள் அதிகாரியிடம் இவற்றைக் கேட்கலாம்:\n' +
        '1. என் பயிர் இந்த பருவத்தில் அடங்கலில் பதிவாகியுள்ளதா?\n' +
        '2. வயல் சேத ஆய்வு எப்போது நடக்கும்?\n' +
        '3. தற்போதைய விதிகளின்படி எந்த நிவாரணம் கிடைக்கும்?\n\n' +
        'மேலும் தகவல் தேவையா?',
      completionAskOfficerVoice:
        'பயிர் பதிவும் வயல் ஆய்வு தேதியும் அதிகாரியிடம் கேட்டுத் தெரிந்துகொள்ளுங்கள்.\nமேலும் தகவல் தேவையா?',
      completionAskSaveScreen:
        'சரி. இந்த உரையாடலைக் குறிப்புகளில் சேமிக்க விரும்புகிறீர்களா?',
      completionAskSaveVoice:
        'சரி!\nஇந்த உரையாடலைக் குறிப்புகளில் சேமிக்க விரும்புகிறீர்களா?',
      completionSavedScreen: 'உங்கள் உரையாடல் குறிப்புகளில் சேமிக்கப்பட்டது.',
      completionSavedVoice:
        'சரி! குறிப்புகளில் சேமித்துவிட்டேன்.\nஎப்போது உதவி வேண்டுமானாலும் மீண்டும் பேசுங்கள்.',
      completionDoneScreen:
        'நல்லது! எப்போது உதவி வேண்டுமானாலும் மீண்டும் கேளுங்கள். நன்றி!',
      completionDoneVoice:
        'நல்லது! எப்போது தேவைப்பட்டாலும் மீண்டும் பேசுங்கள்.\nநன்றி!',
    },
  },

  kn: {
    labels: {
      generalCrop: 'ಸಾಮಾನ್ಯ ಸಲಹೆ',
      lossTopic: 'ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರ',
      schemesTopic: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
      diseaseTopic: 'ಬೆಳೆ ಸಮಸ್ಯೆ',
      agriGeneral: 'ಸಾಮಾನ್ಯ ಕೃಷಿ',
      assistantName: 'ರೈತ ಮಿತ್ರ',
      localOfficerName: 'ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK)',
      otherAreaChip: 'ಇತರ ಪ್ರದೇಶ',
      otherCropChip: 'ಇತರ ಬೆಳೆ',
      otherAcresChip: 'ಬೇರೆ ವಿಸ್ತೀರ್ಣ',
    },
    locationOptionsByRegion: {
      bengaluru_south: [
        'ತುಮಕೂರು / ರಾಮನಗರ ಪ್ರದೇಶ',
        'ಕೋಲಾರ / ಚಿಕ್ಕಬಳ್ಳಾಪುರ ಪ್ರದೇಶ',
        'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
        'ಇತರ ಪ್ರದೇಶ',
      ],
      mysuru: [
        'ಮಂಡ್ಯ / ಮೈಸೂರು ಪ್ರದೇಶ',
        'ಹಾಸನ / ಚಾಮರಾಜನಗರ ಪ್ರದೇಶ',
        'ಕೊಡಗು ಗ್ರಾಮಾಂತರ',
        'ಇತರ ಪ್ರದೇಶ',
      ],
      north_karnataka: [
        'ಧಾರವಾಡ / ಹುಬ್ಬಳ್ಳಿ ಪ್ರದೇಶ',
        'ಬೆಳಗಾವಿ / ಬಾಗಲಕೋಟೆ ಪ್ರದೇಶ',
        'ಕಲಬುರಗಿ / ರಾಯಚೂರು ಪ್ರದೇಶ',
        'ಇತರ ಪ್ರದೇಶ',
      ],
      coastal_karnataka: [
        'ಮಂಗಳೂರು / ದಕ್ಷಿಣ ಕನ್ನಡ ಪ್ರದೇಶ',
        'ಉಡುಪಿ ಪ್ರದೇಶ',
        'ಕಾರವಾರ / ಉತ್ತರ ಕನ್ನಡ ಪ್ರದೇಶ',
        'ಇತರ ಪ್ರದೇಶ',
      ],
    },
    cropOptions: ['ಭತ್ತ', 'ಮೆಣಸಿನಕಾಯಿ', 'ಹತ್ತಿ', 'ಮೆಕ್ಕೆಜೋಳ', 'ಶೇಂಗಾ', 'ಇತರ ಬೆಳೆ'],
    acresOptions: [
      '1 ಎಕರೆ',
      '2 ಎಕರೆ',
      '3 ಎಕರೆ',
      '5 ಎಕರೆ ಅಥವಾ ಹೆಚ್ಚು',
      'ಬೇರೆ ವಿಸ್ತೀರ್ಣ',
    ],
    damageExtentOptions: [
      { key: 'complete', label: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ', regex: /(ಸಂಪೂರ್ಣ|ಪೂರ್ತಿ|ಮೊತ್ತ)/i },
      { key: 'partial', label: 'ಕೆಲವು ಭಾಗ ಮಾತ್ರ ಹಾನಿಯಾಗಿದೆ', regex: /(ಭಾಗ|ಸ್ವಲ್ಪ|ಅರ್ಧ)/i },
      { key: 'submerged', label: 'ಬೆಳೆ ನೀರಿನಲ್ಲಿ ಮುಳುಗಿದೆ', regex: /(ನೀರಿನಲ್ಲಿ ಮುಳುಗಿ|ನೆರೆ)/i },
      { key: 'unknown', label: 'ಹಾನಿಯ ಪ್ರಮಾಣ ಇನ್ನೂ ಗೊತ್ತಿಲ್ಲ', regex: /(ಗೊತ್ತಿಲ್ಲ|ತಿಳಿದಿಲ್ಲ)/i },
    ],
    timingOptions: [
      'ಇಂದು',
      'ನಿನ್ನೆ',
      'ಕಳೆದ 2–3 ದಿನಗಳಲ್ಲಿ',
      'ಕಳೆದ ವಾರ',
      'ಒಂದು ತಿಂಗಳ ಹಿಂದೆ',
      'ನಿಖರವಾಗಿ ನೆನಪಿಲ್ಲ',
    ],
    yesNoUnknownOptions: ['ಹೌದು', 'ಇಲ್ಲ', 'ಗೊತ್ತಿಲ್ಲ'],
    yesNoPattern: {
      yes: /(ಹೌದು|ಇದೆ|ಮಾಡಿಸಿದ್ದೇನೆ|yes)/i,
      no: /(ಇಲ್ಲ|ಮಾಡಿಸಿಲ್ಲ|no)/i,
      unknown: /(ಗೊತ್ತಿಲ್ಲ|ನೆನಪಿಲ್ಲ|unknown)/i,
    },
    insuranceQuestionMarker: 'ಬೆಳೆ ವಿಮೆ ಮಾಡಿಸಿದ್ದೀರಾ',
    customLocationPromptCue: 'ನಿಮ್ಮ ಗ್ರಾಮ ಅಥವಾ ತಾಲ್ಲೂಕು ಹೆಸರು ಹೇಳಿ',
    customCropPromptCue: 'ಯಾವ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ',
    schemeTypes: [
      'ಬೀಜ ಸಬ್ಸಿಡಿ',
      'ಬೆಳೆ ವಿಮೆ',
      'ರೈತ ಆರ್ಥಿಕ ನೆರವು ಯೋಜನೆ',
      'ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ ಸಬ್ಸಿಡಿ',
    ],
    symptomQuickOptions: [
      'ಎಲೆಗಳು ಹಳದಿಯಾಗುತ್ತಿವೆ',
      'ಎಲೆಗಳ ಮೇಲೆ ಚುಕ್ಕೆಗಳಿವೆ',
      'ಗಿಡ ಬಾಡುತ್ತಿದೆ / ಒಣಗುತ್ತಿದೆ',
      'ಕೀಟಗಳು ಕಾಣಿಸುತ್ತಿವೆ',
    ],
    leafSpreadOptions: [
      'ಕೆಳಗಿನ ಎಲೆಗಳ ಮೇಲೆ',
      'ಮೇಲಿನ ಕುಡಿ ಎಲೆಗಳ ಮೇಲೆ',
      'ಇಡೀ ಗಿಡದ ಮೇಲೆ',
      'ಎಲೆಗಳು ಮುದುಡುತ್ತಿವೆ',
    ],
    fieldConditionOptions: [
      'ಮಣ್ಣು ಒದ್ದೆಯಾಗಿದೆ / ನೀರು ನಿಂತಿದೆ',
      'ಮಣ್ಣು ತುಂಬಾ ಒಣಗಿದೆ',
      'ಎಲೆಗಳ ಕೆಳಗೆ ಸಣ್ಣ ಕೀಟಗಳಿವೆ',
      'ಗೊತ್ತಿಲ್ಲ',
    ],
    completionOptions: [
      'ಹೌದು, ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕು',
      'ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ತೋರಿಸಿ',
      'ಬೇಡ, ಧನ್ಯವಾದಗಳು',
    ],
    moreInfoOptions: [
      'ಯಾವ ದಾಖಲೆಗಳನ್ನು ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕು?',
      'ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ತೋರಿಸಿ',
      'ಅಧಿಕಾರಿಯನ್ನು ಏನು ಕೇಳಬೇಕು?',
      'ಬೇಡ, ಧನ್ಯವಾದಗಳು',
    ],
    saveToNotesOptions: ['ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಿ', 'ಅಗತ್ಯವಿಲ್ಲ'],
    starterOptions: [
      'ಎಲೆ ರೋಗ / ಕೀಟ ಸಮಸ್ಯೆ',
      'ಮಳೆಯಿಂದ ಬೆಳೆ ಹಾನಿ / ಪರಿಹಾರ',
      'ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ / ಯೋಜನೆಗಳು',
    ],
    phrases: {
      emptyPrompt: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಬೆಳೆ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      starterText:
        'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ರೈತ ಮಿತ್ರ.\nನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಏನು ಸಮಸ್ಯೆ ಅಥವಾ ಯಾವ ಯೋಜನೆ ಬಗ್ಗೆ ತಿಳಿಯಬೇಕು ಹೇಳಿ, ಒಟ್ಟಿಗೆ ನೋಡೋಣ.',
      starterVoice:
        'ನಮಸ್ಕಾರ! ನಾನು ರೈತ ಮಿತ್ರ.\nನಿಮ್ಮ ಬೆಳೆಗೆ ಏನು ಸಹಾಯ ಬೇಕು ಹೇಳಿ.',
      compensationIntroFirst: (cropPrefix) =>
        `ಅಯ್ಯೋ! ನಿಮ್ಮ ${cropPrefix}ಬೆಳೆ ಹಾನಿಯಾಯಿತೇ? ಕೇಳಿ ತುಂಬಾ ಬೇಸರವಾಯಿತು.\nಸರಿ, ಸರ್ಕಾರದ ನೆರವು ಅಥವಾ ವಿಮೆ ಹೇಗೆ ಪಡೆಯಬಹುದು ನೋಡೋಣ.\n\nನೀವು ಯಾವ ಪ್ರದೇಶದಲ್ಲಿದ್ದೀರಿ?`,
      compensationVoiceFirst: (cropPrefix) =>
        `ಅಯ್ಯೋ, ನಿಮ್ಮ ${cropPrefix}ಬೆಳೆ ಹಾನಿಯಾಯಿತೇ? ತುಂಬಾ ಕಷ್ಟ.\nಸರ್ಕಾರಿ ನೆರವು ಹೇಗೆ ಸಿಗಬಹುದು ನೋಡೋಣ.\nನೀವು ಯಾವ ಪ್ರದೇಶದಲ್ಲಿದ್ದೀರಿ?`,
      compensationIntroFollow: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ.\n\nನಿಮ್ಮ ಹೊಲ ಎಲ್ಲಿದೆ?',
      compensationVoiceFollow: 'ಒಂದು ಚಿಕ್ಕ ವಿವರ.\nನಿಮ್ಮ ಹೊಲ ಯಾವ ಪ್ರದೇಶದಲ್ಲಿದೆ?',
      askCustomLocation:
        'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗ್ರಾಮ ಅಥವಾ ತಾಲ್ಲೂಕು ಹೆಸರನ್ನು ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      askCropForLoss: 'ಸರಿ. ಯಾವ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ?',
      askCropForLossVoice: 'ಸರಿ.\nಯಾವ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ?',
      askCustomCrop: 'ಹಾನಿಯಾದ ಬೆಳೆಯ ಹೆಸರನ್ನು ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      askAcres: (location, cropPrefix) =>
        `ಸರಿ, ${location}.\nನಿಮ್ಮ ${cropPrefix}ಬೆಳೆ ಎಷ್ಟು ಎಕರೆಯಲ್ಲಿ ಹಾನಿಯಾಗಿದೆ?`,
      askCustomAcres: 'ಎಷ್ಟು ಎಕರೆ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ ಎಂದು ಹೇಳಿ.',
      askExtent: (acres) => `ಸರಿ, ${acres}.\nಬೆಳೆ ಎಷ್ಟರ ಮಟ್ಟಿಗೆ ಹಾನಿಯಾಗಿದೆ?`,
      askTiming: 'ಅರ್ಥವಾಯಿತು.\nಈ ಹಾನಿ ಯಾವಾಗ ಸಂಭವಿಸಿದೆ?',
      askInsurance: (acres, cropLabel) =>
        acres && cropLabel
          ? `ನಿಮ್ಮ ${acres} ${cropLabel} ಹಾನಿ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಿದ್ದೇನೆ. ಮುಂದೆ ಬೆಳೆ ವಿಮೆ ಬಗ್ಗೆ ನೋಡೋಣ.\n\nನಿಮ್ಮ ಬೆಳೆಗೆ ಬೆಳೆ ವಿಮೆ ಮಾಡಿಸಿದ್ದೀರಾ?`
          : 'ನಿಮ್ಮ ಬೆಳೆಗೆ ಬೆಳೆ ವಿಮೆ ಮಾಡಿಸಿದ್ದೀರಾ?',
      askInsuranceVoice: (acres, cropLabel) =>
        acres && cropLabel
          ? `ನಿಮ್ಮ ${acres} ${cropLabel} ವಿವರ ತೆಗೆದುಕೊಂಡಿದ್ದೇನೆ.\nಬೆಳೆ ವಿಮೆ ಮಾಡಿಸಿದ್ದೀರಾ?`
          : 'ಬೆಳೆ ವಿಮೆ ಮಾಡಿಸಿದ್ದೀರಾ?',
      insuranceNoteYes:
        'ಬೆಳೆ ವಿಮೆ ಇರುವುದರಿಂದ, ವಿಮಾ ಸಂಸ್ಥೆ ಮತ್ತು ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ತಕ್ಷಣ ಮಾಹಿತಿ ನೀಡಿ.',
      insuranceNoteUnknown:
        'ಬ್ಯಾಂಕ್ ಬೆಳೆ ಸಾಲ ಅಥವಾ ಪಹಣಿ/ಬೆಳೆ ಸಮೀಕ್ಷೆಯಲ್ಲಿ ವಿಮೆ ಇದೆಯೇ ಎಂದು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
      insuranceNoteNo:
        'ವಿಮೆ ಇಲ್ಲದಿದ್ದರೂ, ಸರ್ಕಾರದ ಪ್ರಕೃತಿ ವಿಕೋಪ ಪರಿಹಾರ ಪಟ್ಟಿಯಲ್ಲಿ ಹೆಸರು ನೋಂದಣಿಗೆ ಕೃಷಿ ಮತ್ತು ಕಂದಾಯ ಅಧಿಕಾರಿಯನ್ನು ಭೇಟಿ ಮಾಡಿ.',
      compensationFinalScreen: (
        state,
        insuranceGuidance,
        hasDiseaseSecondary
      ) =>
        `${state.location} ಪ್ರದೇಶದ ${state.acres} ${state.crop.label} ಬೆಳೆ ಹಾನಿಗೆ ನೀವು ತಕ್ಷಣ ಮಾಡಬೇಕಾದ ಕ್ರಮಗಳು:\n\n` +
        '1. ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು: ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK), ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಗ್ರಾಮ ಲೆಕ್ಕಿಗರನ್ನು (VA) ಭೇಟಿ ಮಾಡಿ.\n' +
        '2. ಅಧಿಕಾರಿಯನ್ನು ಏನು ಕೇಳಬೇಕು: "ನನ್ನ ಬೆಳೆ ಸಮೀಕ್ಷೆಯಲ್ಲಿ (Crop Survey) ದಾಖಲಾಗಿದೆಯೇ?", "ಹೊಲ ಪರಿಶೀಲನೆ ಯಾವಾಗ?" ಎಂದು ಕೇಳಿ.\n' +
        `3. ವಿಮೆ ಮಾಹಿತಿ: ${insuranceGuidance}\n` +
        '4. ಕೊಂಡೊಯ್ಯಬೇಕಾದ ದಾಖಲೆಗಳು: ಆಧಾರ್ ಕಾರ್ಡ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್, ಪಹಣಿ (RTC) ಮತ್ತು ಹಾನಿಯಾದ ಹೊಲದ ಫೋಟೋಗಳು.\n\n' +
        'ಗಮನಿಸಿ: ಪರಿಹಾರ ಮೊತ್ತ ಮತ್ತು ಅರ್ಹತೆಯು ಸರ್ಕಾರದ ಆದೇಶ ಮತ್ತು ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ.' +
        (hasDiseaseSecondary
          ? '\n\nಎಲೆಗಳ ಚುಕ್ಕೆ ರೋಗದ ಬಗ್ಗೆ ಪ್ರತ್ಯೇಕ ಸಲಹೆ ಬೇಕಾದರೆ ಮುಂದೆ ಕೇಳಿ.'
          : '') +
        '\n\nಈ ಬಗ್ಗೆ ನಿಮಗೆ ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      compensationFinalVoice:
        'ಮುಂದೆ ಮಾಡಬೇಕಾದ ಕೆಲಸಗಳು ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ನೀಡಿದ್ದೇನೆ.\nತಕ್ಷಣ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರವನ್ನು ಭೇಟಿ ಮಾಡಿ ಬೆಳೆ ಸಮೀಕ್ಷೆ ಮತ್ತು ಪರಿಶೀಲನೆ ಬಗ್ಗೆ ಕೇಳಿ.\nಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      schemeAskType: (cropPrefix) =>
        `${cropPrefix}ನೀವು ಯಾವ ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ಸಬ್ಸಿಡಿ ಬಗ್ಗೆ ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?`,
      schemeFinalScreen: (selectedSchemeType, regionLabel) =>
        `${selectedSchemeType} ವಿವರಗಳು ಪ್ರಸ್ತುತ ಸರ್ಕಾರಿ ಆದೇಶ ಮತ್ತು ಜಿಲ್ಲಾ ನಿಯಮಗಳ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿವೆ (${regionLabel}). ನಿಖರ ಸಬ್ಸಿಡಿ ಪ್ರಮಾಣ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಮುಂಚಿತವಾಗಿ ಹೇಳಲಾಗುವುದಿಲ್ಲ.\n\n` +
        'ಮಾಡಬೇಕಾದ ಕ್ರಮಗಳು:\n' +
        '1. ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.\n' +
        '2. ಆಧಾರ್, ಪಹಣಿ (RTC), ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.\n' +
        '3. ಅರ್ಜಿ ಸ್ವೀಕಾರದ ಪ್ರಸ್ತುತ ಸ್ಥಿತಿಯನ್ನು ಅಧಿಕಾರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.\n\n' +
        'ಈ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      schemeFinalVoice: (selectedSchemeType) =>
        `${selectedSchemeType} ಮಾಹಿತಿ ಪ್ರಸ್ತುತ ಸರ್ಕಾರಿ ನಿಯಮಗಳ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿದೆ.\nಸರಿಯಾದ ಮಾಹಿತಿಗಾಗಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರವನ್ನು ಭೇಟಿ ಮಾಡಿ.\nಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?`,
      diseaseAskCrop:
        'ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆ ಅರ್ಥವಾಯಿತು. ಸರಿಯಾದ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ದಯವಿಟ್ಟು ಬೆಳೆಯ ಹೆಸರನ್ನು ಹೇಳಿ.',
      diseaseAskSymptom: (cropLabel) =>
        `${cropLabel} ಬೆಳೆಯಲ್ಲಿ ನಿಮಗೆ ಯಾವ ಬದಲಾವಣೆ ಕಾಣುತ್ತಿದೆ?`,
      diseaseAskSpread: (cropLabel, symptomLabel) =>
        `ಹೌದಾ? ${cropLabel} ಬೆಳೆಯಲ್ಲಿ ${symptomLabel} ಕಾಣಿಸುತ್ತಿದೆಯೇ?\nಗಿಡದ ಯಾವ ಭಾಗದಲ್ಲಿ ಇದು ಹೆಚ್ಚಾಗಿದೆ?`,
      diseaseAskCondition:
        'ಅರ್ಥವಾಯಿತು.\nಹೊಲದ ಮಣ್ಣು ಮತ್ತು ಎಲೆಗಳ ಕೆಳಭಾಗ ಹೇಗಿದೆ?',
      diseaseFinalScreen: (cropLabel, symptomLabel, spread, fieldCondition) =>
        `${cropLabel} (${symptomLabel}, ${spread}, ${fieldCondition}) ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಸುರಕ್ಷಿತ ಪ್ರಾಥಮಿಕ ಕ್ರಮಗಳು:\n\n` +
        '1. ನೀರಿನ ನಿರ್ವಹಣೆ: ಹೊಲದಲ್ಲಿ ಹೆಚ್ಚುವರಿ ನೀರು ನಿಂತಿದ್ದರೆ ಹೊರಹಾಕಿ; ಒಣಗಿದ್ದರೆ ಬೆಳಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ಲಘು ನೀರು ಕೊಡಿ.\n' +
        '2. ಹೊಲದ ಶುಚಿತ್ವ: ತೀವ್ರ ಹಾನಿಯಾದ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ಹೊಲದಿಂದ ಹೊರಗೆ ಹಾಕಿ, ಕಳೆ ತೆಗೆಯಿರಿ.\n' +
        '3. ತಜ್ಞರ ಸಲಹೆ: ನಿಖರ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಔಷಧ ಪ್ರಮಾಣಕ್ಕಾಗಿ ಹಾನಿಯಾದ ಎಲೆಯನ್ನು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ತೋರಿಸಿ.\n\n' +
        'ಈ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      diseaseFinalVoice:
        'ಮೊದಲು ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಂಡು, ಹಾನಿಯಾದ ಎಲೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ.\nಸರಿಯಾದ ಔಷಧ ಪ್ರಮಾಣಕ್ಕಾಗಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಎಲೆಯನ್ನು ತೋರಿಸುವುದು ಉತ್ತಮ.\nಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      completionMoreScreen:
        'ಸರಿ. ಇನ್ನೂ ಯಾವ ವಿಷಯದ ಬಗ್ಗೆ ತಿಳಿಯಬೇಕು ಎಂದು ಕೇಳಿ ಅಥವಾ ಕೆಳಗೆ ಆಯ್ಕೆಮಾಡಿ.',
      completionMoreVoice: 'ಸರಿ.\nಇನ್ನೇನು ಮಾಹಿತಿ ಬೇಕು ಹೇಳಿ.',
      completionLinksScreen:
        'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳ ವಿವರಗಳನ್ನು ಕೆಳಗೆ ನೀಡಿದ್ದೇನೆ.\n\nಇದರ ಬಗ್ಗೆ ಇನ್ನೂ ಸಹಾಯ ಬೇಕೇ?',
      completionLinksVoice:
        'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ವಿವರಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ನೀಡಿದ್ದೇನೆ.\nಇನ್ನಷ್ಟು ಸಹಾಯ ಬೇಕೇ?',
      completionDocsScreen:
        'ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಭೇಟಿಯಾಗುವಾಗ ಇವುಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ:\n' +
        '1. ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್\n' +
        '2. ಪಹಣಿ / ಜಮೀನು ದಾಖಲೆಗಳು\n' +
        '3. ಬೆಳೆ ಸಮೀಕ್ಷೆ ವಿವರ ಮತ್ತು ಹೊಲದ ಫೋಟೋಗಳು\n\n' +
        'ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      completionDocsVoice:
        'ಆಧಾರ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್, ಜಮೀನು ದಾಖಲೆ ಮತ್ತು ಹೊಲದ ಫೋಟೋಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.\nಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      completionAskOfficerScreen:
        'ನೀವು ಅಧಿಕಾರಿಯನ್ನು ಈ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು:\n' +
        '1. ನನ್ನ ಬೆಳೆ ಸಮೀಕ್ಷೆಯಲ್ಲಿ ಸರಿಯಾಗಿ ದಾಖಲಾಗಿದೆಯೇ?\n' +
        '2. ಹೊಲ ಪರಿಶೀಲನೆ ಯಾವಾಗ ನಡೆಯುತ್ತದೆ?\n' +
        '3. ಪ್ರಸ್ತುತ ನಿಯಮದ ಪ್ರಕಾರ ಯಾವ ನೆರವಿಗೆ ಅರ್ಹತೆ ಇದೆ?\n\n' +
        'ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      completionAskOfficerVoice:
        'ಬೆಳೆ ಸಮೀಕ್ಷೆ ದಾಖಲೆ ಮತ್ತು ಹೊಲ ಪರಿಶೀಲನೆ ದಿನಾಂಕದ ಬಗ್ಗೆ ಅಧಿಕಾರಿಯನ್ನು ಕೇಳಿ.\nಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕೇ?',
      completionAskSaveScreen:
        'ಸರಿ. ಈ ಸಂಭಾಷಣೆಯನ್ನು ಟಿಪ್ಪಣಿಗಳಲ್ಲಿ ಉಳಿಸಲು ಇಷ್ಟಪಡುತ್ತೀರಾ?',
      completionAskSaveVoice:
        'ಸರಿ!\nಈ ಸಂಭಾಷಣೆಯನ್ನು ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಬೇಕೇ?',
      completionSavedScreen: 'ನಿಮ್ಮ ಸಂಭಾಷಣೆ ಟಿಪ್ಪಣಿಗಳಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.',
      completionSavedVoice:
        'ಸರಿ! ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಿದ್ದೇನೆ.\nಯಾವಾಗ ಬೇಕಾದರೂ ಮತ್ತೆ ಮಾತನಾಡಿ.',
      completionDoneScreen:
        'ಒಳ್ಳೆಯದು! ನಿಮಗೆ ಸಹಾಯ ಬೇಕಾದಾಗ ಯಾವಾಗಲೂ ಮಾತನಾಡಿ. ಧನ್ಯವಾದಗಳು.',
      completionDoneVoice:
        'ಒಳ್ಳೆಯದು! ಸಹಾಯ ಬೇಕಾದಾಗ ಮತ್ತೆ ಮಾತನಾಡಿ.\nಧನ್ಯವಾದಗಳು!',
    },
  },

  ml: {
    labels: {
      generalCrop: 'പൊതു ഉപദേശം',
      lossTopic: 'വിളനാശ നഷ്ടപരിഹാരം',
      schemesTopic: 'സർക്കാർ പദ്ധതികൾ',
      diseaseTopic: 'വിള പ്രശ്നം',
      agriGeneral: 'പൊതു കൃഷി',
      assistantName: 'റൈതു മിത്ര',
      localOfficerName: 'അടുത്തുള്ള കൃഷിഭവൻ / വില്ലേജ് ഓഫീസ്',
      otherAreaChip: 'മറ്റ് പ്രദേശം',
      otherCropChip: 'മറ്റ് വിള',
      otherAcresChip: 'മറ്റ് വിസ്തീർണ്ണം',
    },
    locationOptionsByRegion: {
      malabar: [
        'കോഴിക്കോട് / വയനാട് പ്രദേശം',
        'മലപ്പുറം / കണ്ണൂർ പ്രദേശം',
        'കാസർകോട് ഗ്രാമപ്രദേശം',
        'മറ്റ് പ്രദേശം',
      ],
      central_kerala: [
        'തൃശ്ശൂർ / പാലക്കാട് പ്രദേശം',
        'എറണാകുളം / ഇടുക്കി പ്രദേശം',
        'ചാലക്കുടി / പെരിയാർ മേഖല',
        'മറ്റ് പ്രദേശം',
      ],
      travancore: [
        'ആലപ്പുഴ / കുട്ടനാട് പ്രദേശം',
        'കോട്ടയം / പത്തനംതിട്ട പ്രദേശം',
        'തിരുവനന്തപുരം / കൊല്ലം പ്രദേശം',
        'മറ്റ് പ്രദേശം',
      ],
    },
    cropOptions: ['നെൽകൃഷി', 'പച്ചമുളക്', 'പരുത്തി', 'ചോളം', 'നിലക്കടല', 'മറ്റ് വിള'],
    acresOptions: [
      '1 ഏക്കർ',
      '2 ഏക്കർ',
      '3 ഏക്കർ',
      '5 ഏക്കർ അല്ലെങ്കിൽ കൂടുതൽ',
      'മറ്റ് വിസ്തീർണ്ണം',
    ],
    damageExtentOptions: [
      { key: 'complete', label: 'മുഴുവൻ വിളയും നശിച്ചു', regex: /(മുഴുവൻ|പൂർണ്ണമായി)/i },
      { key: 'partial', label: 'കുറച്ചു ഭാഗം മാത്രമാണ് നശിച്ചത്', regex: /(ഭാഗികമായി|കുറച്ചു ഭാഗം|പകുതി)/i },
      { key: 'submerged', label: 'വിള വെള്ളത്തിൽ മുങ്ങി', regex: /(വെള്ളത്തിൽ മുങ്ങി|വെള്ളപ്പൊക്കം)/i },
      { key: 'unknown', label: 'നഷ്ടത്തിന്റെ അളവ് ഇപ്പോൾ അറിയില്ല', regex: /(അറിയില്ല|ഇപ്പോൾ)/i },
    ],
    timingOptions: [
      'ഇന്ന്',
      'ഇന്നലെ',
      'കഴിഞ്ഞ 2–3 ദിവസങ്ങളിൽ',
      'കഴിഞ്ഞ ആഴ്ച',
      'ഒരു മാസം മുൻപ്',
      'കൃത്യമായി ഓർമ്മയില്ല',
    ],
    yesNoUnknownOptions: ['അതെ', 'ഇല്ല', 'അറിയില്ല'],
    yesNoPattern: {
      yes: /(അതെ|ഉണ്ട്|എടുത്തിട്ടുണ്ട്|yes)/i,
      no: /(ഇല്ല|എടുത്തിട്ടില്ല|no)/i,
      unknown: /(അറിയില്ല|ഓർമ്മയില്ല|unknown)/i,
    },
    insuranceQuestionMarker: 'വിള ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ',
    customLocationPromptCue: 'ഗ്രാമത്തിന്റെയോ പഞ്ചായത്തിന്റെയോ പേര് പറയൂ',
    customCropPromptCue: 'ഏത് വിളയാണ് നശിച്ചത്',
    schemeTypes: [
      'വിത്ത് സബ്സിഡി',
      'വിള ഇൻഷുറൻസ്',
      'കർഷക ധനസഹായ പദ്ധതി',
      'കാർഷിക യന്ത്ര സബ്സിഡി',
    ],
    symptomQuickOptions: [
      'ഇലകൾ മഞ്ഞളിക്കുന്നു',
      'ഇലകളിൽ പുള്ളികൾ ഉണ്ട്',
      'ചെടി വാടുന്നു / ഉണങ്ങുന്നു',
      'കീടങ്ങളെ കാണുന്നുണ്ട്',
    ],
    leafSpreadOptions: [
      'താഴത്തെ ഇലകളിൽ',
      'മുകളിലെ തളിരിലകളിൽ',
      'ചെടി മുഴുവൻ',
      'ഇലകൾ ചുരുളുന്നു',
    ],
    fieldConditionOptions: [
      'മണ്ണ് നനഞ്ഞിരിക്കുന്നു / വെള്ളക്കെട്ട് ഉണ്ട്',
      'മണ്ണ് നന്നായി ഉണങ്ങിയിരിക്കുന്നു',
      'ഇലകളുടെ അടിയിൽ ചെറിയ പ്രാണികൾ ഉണ്ട്',
      'അറിയില്ല',
    ],
    completionOptions: [
      'അതെ, കൂടുതൽ വിവരങ്ങൾ വേണം',
      'സർക്കാർ വെബ്സൈറ്റുകൾ കാണിക്കൂ',
      'വേണ്ട, നന്ദി',
    ],
    moreInfoOptions: [
      'എന്തൊക്കെ രേഖകൾ കരുതണം?',
      'സർക്കാർ വെബ്സൈറ്റുകൾ കാണിക്കൂ',
      'ഉദ്യോഗസ്ഥനോട് എന്താണ് ചോദിക്കേണ്ടത്?',
      'വേണ്ട, നന്ദി',
    ],
    saveToNotesOptions: ['കുറിപ്പിൽ സൂക്ഷിക്കുക', 'ആവശ്യമില്ല'],
    starterOptions: [
      'വിളയിലെ ഇലരോഗം / കീടബാധ',
      'മഴ അല്ലെങ്കിൽ വെള്ളപ്പൊക്ക വിളനാശം / സഹായം',
      'സർക്കാർ സബ്സിഡികൾ / പദ്ധതികൾ',
    ],
    phrases: {
      emptyPrompt: 'ദയവായി നിങ്ങളുടെ കൃഷി സംശയം മലയാളത്തിൽ പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യൂ.',
      starterText:
        'നമസ്കാരം! ഞാൻ റൈതു മിത്രയാണ്.\nനിങ്ങളുടെ കൃഷിയിടത്തിലെ പ്രശ്നമോ സർക്കാർ പദ്ധതിയോ പറയൂ, നമുക്ക് ഒന്നിച്ചു നോക്കാം.',
      starterVoice:
        'നമസ്കാരം! ഞാൻ റൈതു മിത്രയാണ്.\nനിങ്ങളുടെ വിളയെക്കുറിച്ച് എന്ത് സഹായമാണ് വേണ്ടതെന്ന് പറയൂ.',
      compensationIntroFirst: (cropPrefix) =>
        `അയ്യോ! നിങ്ങളുടെ ${cropPrefix}വിള നശിച്ചുപോയോ? കേട്ട് വളരെ വിഷമം തോന്നി.\nശരി, സർക്കാർ സഹായമോ ഇൻഷുറൻസോ ലഭിക്കാൻ എന്തൊക്കെ ചെയ്യണമെന്ന് നോക്കാം.\n\nനിങ്ങൾ ഏത് പ്രദേശത്താണ് ഉള്ളത്?`,
      compensationVoiceFirst: (cropPrefix) =>
        `അയ്യോ, നിങ്ങളുടെ ${cropPrefix}വിള നശിച്ചതറിഞ്ഞ് വളരെ വിഷമമുണ്ട്.\nസർക്കാർ സഹായത്തിന് എന്താണ് ചെയ്യേണ്ടതെന്ന് നമുക്ക് നോക്കാം.\nനിങ്ങൾ ഏത് പ്രദേശത്താണ് താമസിക്കുന്നത്?`,
      compensationIntroFollow: 'ദയവായി നിങ്ങളുടെ പ്രദേശം തിരഞ്ഞെടുക്കുക.\n\nനിങ്ങളുടെ കൃഷിയിടം എവിടെയാണ്?',
      compensationVoiceFollow: 'ഒരു ചെറിയ കാര്യം.\nനിങ്ങളുടെ കൃഷിയിടം ഏത് പ്രദേശത്താണ്?',
      askCustomLocation:
        'ദയവായി നിങ്ങളുടെ ഗ്രാമത്തിന്റെയോ പഞ്ചായത്തിന്റെയോ പേര് പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യൂ.',
      askCropForLoss: 'ശരി. ഏത് വിളയാണ് നശിച്ചത്?',
      askCropForLossVoice: 'ശരി.\nഏത് വിളയാണ് നശിച്ചത്?',
      askCustomCrop: 'നശിച്ച വിളയുടെ പേര് പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യൂ.',
      askAcres: (location, cropPrefix) =>
        `ശരി, ${location}.\nനിങ്ങളുടെ ${cropPrefix}വിള എത്ര ഏക്കറിലാണ് നശിച്ചത്?`,
      askCustomAcres: 'എത്ര ഏക്കറിലാണ് നഷ്ടമുണ്ടായതെന്ന് പറയൂ.',
      askExtent: (acres) => `ശരി, ${acres}.\nവിളയ്ക്ക് എത്രത്തോളം നാശമുണ്ടായി?`,
      askTiming: 'മനസ്സിലായി.\nഎപ്പോഴാണ് ഈ നാശനഷ്ടം ഉണ്ടായത്?',
      askInsurance: (acres, cropLabel) =>
        acres && cropLabel
          ? `നിങ്ങളുടെ ${acres} ${cropLabel} നഷ്ട വിവരങ്ങൾ ഞാൻ കുറിച്ചെടുത്തു. ഇനി ഇൻഷുറൻസ് ഉണ്ടോയെന്ന് നോക്കാം.\n\nനിങ്ങൾ വിള ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ?`
          : 'നിങ്ങൾ വിള ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ?',
      askInsuranceVoice: (acres, cropLabel) =>
        acres && cropLabel
          ? `നിങ്ങളുടെ ${acres} ${cropLabel} വിവരങ്ങൾ കുറിച്ചെടുത്തു.\nവിള ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ?`
          : 'വിള ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ?',
      insuranceNoteYes:
        'വിള ഇൻഷുറൻസ് ഉള്ളതിനാൽ ഇൻഷുറൻസ് കമ്പനിയെയും കൃഷിഭവനെയും ഉടൻ അറിയിക്കുക.',
      insuranceNoteUnknown:
        'ബാങ്ക് വായ്പയിലൂടെയോ എയിംസ് (AIMS) പോർട്ടൽ വഴിയോ ഇൻഷുറൻസ് ഉണ്ടോയെന്ന് കൃഷിഭവനിൽ പരിശോധിക്കുക.',
      insuranceNoteNo:
        'ഇൻഷുറൻസ് ഇല്ലെങ്കിലും പ്രകൃതിക്ഷോഭ ദുരിതാശ്വാസ സഹായത്തിന് പേര് ചേർക്കാൻ കൃഷിഭവനിലും വില്ലേജ് ഓഫീസിലും ബന്ധപ്പെടുക.',
      compensationFinalScreen: (
        state,
        insuranceGuidance,
        hasDiseaseSecondary
      ) =>
        `${state.location} പ്രദേശത്തെ ${state.acres} ${state.crop.label} നഷ്ടത്തിന് ഉടൻ ചെയ്യേണ്ട കാര്യങ്ങൾ:\n\n` +
        '1. എവിടെ പോകണം: അടുത്തുള്ള കൃഷിഭവൻ (Krishi Bhavan) അല്ലെങ്കിൽ വില്ലേജ് ഓഫീസ് സന്ദർശിക്കുക.\n' +
        '2. എന്താണ് ചോദിക്കേണ്ടത്: "എന്റെ കൃഷി വിവരങ്ങൾ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ടോ?", "നാശനഷ്ട പരിശോധന എപ്പോഴാണ്?" എന്ന് ചോദിക്കുക.\n' +
        `3. ഇൻഷുറൻസ് വിവരം: ${insuranceGuidance}\n` +
        '4. കരുതേണ്ട രേഖകൾ: ആധാർ കാർഡ്, ബാങ്ക് പാസ്‌ബുക്ക്, കരം തീർത്ത രസീത് / ഭൂമി രേഖകൾ, നശിച്ച പാടത്തിന്റെ ഫോട്ടോകൾ.\n\n' +
        'ശ്രദ്ധിക്കുക: നഷ്ടപരിഹാര തുകയും അർഹതയും സർക്കാർ ഉത്തരവുകളെയും ഉദ്യോഗസ്ഥ പരിശോധനയെയും ആശ്രയിച്ചിരിക്കും.' +
        (hasDiseaseSecondary
          ? '\n\nഇലകളിലെ പുള്ളികളെക്കുറിച്ച് പ്രത്യേകം അറിയണമെങ്കിൽ അടുത്തതായി അത് ചോദിക്കൂ.'
          : '') +
        '\n\nഇതിനെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങൾ വേണോ?',
      compensationFinalVoice:
        'അടുത്തതായി ചെയ്യേണ്ട കാര്യങ്ങളും കരുതേണ്ട രേഖകളും സ്ക്രീനിൽ നൽകിയിട്ടുണ്ട്.\nഉടൻ അടുത്തുള്ള കൃഷിഭവനിൽ പോയി പരിശോധനയുടെ കാര്യം അന്വേഷിക്കുക.\nകൂടുതൽ വിവരങ്ങൾ വേണോ?',
      schemeAskType: (cropPrefix) =>
        `${cropPrefix}ഏത് സർക്കാർ പദ്ധതിയെക്കുറിച്ചോ സബ്സിഡിയെക്കുറിച്ചോ ആണ് അറിയേണ്ടത്?`,
      schemeFinalScreen: (selectedSchemeType, regionLabel) =>
        `${selectedSchemeType} വിവരങ്ങൾ നിലവിലുള്ള സർക്കാർ ഉത്തരവുകളെയും ജില്ലാ നിയമങ്ങളെയും ആശ്രയിച്ചിരിക്കും (${regionLabel}). കൃത്യമായ സബ്സിഡി തുകയോ അവസാന തീയതിയോ മുൻകൂട്ടി പറയാൻ കഴിയില്ല.\n\n` +
        'ചെയ്യേണ്ട കാര്യങ്ങൾ:\n' +
        '1. അടുത്തുള്ള കൃഷിഭവനുമായി ബന്ധപ്പെടുക.\n' +
        '2. ആധാർ, ഭൂമി രേഖകൾ, ബാങ്ക് പാസ്‌ബുക്ക് എന്നിവ തയ്യാറാക്കി വെക്കുക.\n' +
        '3. നിലവിൽ അപേക്ഷ സ്വീകരിക്കുന്നുണ്ടോ എന്ന് കൃഷി ഓഫീസറോട് ഉറപ്പുവരുത്തുക.\n\n' +
        'ഇതിനെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങൾ വേണോ?',
      schemeFinalVoice: (selectedSchemeType) =>
        `${selectedSchemeType} വിവരങ്ങൾ നിലവിലുള്ള സർക്കാർ നിബന്ധനകൾക്കനുസരിച്ചായിരിക്കും.\nകൃത്യമായ വിവരങ്ങൾക്ക് കൃഷിഭവനുമായി ബന്ധപ്പെടുക.\nകൂടുതൽ വിവരങ്ങൾ വേണോ?`,
      diseaseAskCrop:
        'നിങ്ങളുടെ വിള പ്രശ്നം മനസ്സിലായി. ശരിയായ മാർഗ്ഗനിർദ്ദേശം നൽകാൻ ഏത് വിളയാണെന്ന് പറയൂ.',
      diseaseAskSymptom: (cropLabel) =>
        `${cropLabel} വിളയിൽ എന്ത് മാറ്റമാണ് കാണുന്നത്?`,
      diseaseAskSpread: (cropLabel, symptomLabel) =>
        `ശരി, ${cropLabel} വിളയിൽ ${symptomLabel} കാണുന്നുണ്ടോ?\nചെടിയുടെ ഏത് ഭാഗത്താണ് ഇത് കൂടുതൽ?`,
      diseaseAskCondition:
        'മനസ്സിലായി.\nനിലത്തെ ഈർപ്പവും ഇലകളുടെ അടിഭാഗവും ഇപ്പോൾ എങ്ങനെയുണ്ട്?',
      diseaseFinalScreen: (cropLabel, symptomLabel, spread, fieldCondition) =>
        `${cropLabel} (${symptomLabel}, ${spread}, ${fieldCondition}) വിവരങ്ങൾ പ്രകാരം സുരക്ഷിത പ്രാഥമിക മുൻകരുതലുകൾ:\n\n` +
        '1. ജലനിയന്ത്രണം: പാടത്ത് അമിത വെള്ളക്കെട്ടുണ്ടെങ്കിൽ ഒഴുക്കിക്കളയുക; മണ്ണ് വരണ്ടിരിക്കുകയാണെങ്കിൽ രാവിലെയോ വൈകുന്നേരമോ മിതമായി നനയ്ക്കുക.\n' +
        '2. കൃഷിയിട ശുചിത്വം: കൂടുതൽ കേടുവന്ന ഇലകൾ പറിച്ചു മാറ്റുകയും കളകൾ നീക്കം ചെയ്യുകയും ചെയ്യുക.\n' +
        '3. ഉദ്യോഗസ്ഥ പരിശോധന: കൃത്യമായ രോഗനിർണ്ണയത്തിനും സുരക്ഷിത മരുന്ന് അളവിനും രോഗം ബാധിച്ച ഇല കൃഷിഭവനിലെ ഓഫീസറെ കാണിക്കുക.\n\n' +
        'ഇതിനെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങൾ വേണോ?',
      diseaseFinalVoice:
        'ആദ്യം പാടത്ത് വെള്ളം കെട്ടിനിൽക്കാതെ നോക്കി, കേടുവന്ന ഇലകൾ മാറ്റി വെക്കുക.\nകൃത്യമായ മരുന്നിനും അളവിനും കൃഷിഭവനിൽ ഇല കാണിക്കുന്നതാണ് സുരക്ഷിതം.\nകൂടുതൽ വിവരങ്ങൾ വേണോ?',
      completionMoreScreen:
        'ശരി. ഇനി എന്തിനെക്കുറിച്ചാണ് അറിയേണ്ടതെന്ന് പറയുകയോ താഴെ തിരഞ്ഞെടുക്കുകയോ ചെയ്യൂ.',
      completionMoreVoice: 'ശരി.\nഇനി എന്ത് വിവരമാണ് വേണ്ടതെന്ന് പറയൂ.',
      completionLinksScreen:
        'ഔദ്യോഗിക സർക്കാർ വെബ്സൈറ്റുകളുടെ വിവരങ്ങൾ താഴെ നൽകിയിട്ടുണ്ട്.\n\nഈ വിഷയത്തിൽ ഇനിയും സഹായം വേണോ?',
      completionLinksVoice:
        'ഔദ്യോഗിക വെബ്സൈറ്റുകളുടെ വിവരങ്ങൾ സ്ക്രീനിൽ നൽകിയിട്ടുണ്ട്.\nഇനിയും സഹായം വേണോ?',
      completionDocsScreen:
        'കൃഷി ഓഫീസറെ കാണുമ്പോൾ ഇവ തയ്യാറാക്കി വെക്കുക:\n' +
        '1. ആധാർ കാർഡും ബാങ്ക് പാസ്‌ബുക്കും\n' +
        '2. നികുതി രസീത് / ഭൂമി രേഖകൾ\n' +
        '3. കൃഷി രജിസ്ട്രേഷൻ വിവരങ്ങളും പാടത്തിന്റെ ഫോട്ടോകളും\n\n' +
        'കൂടുതൽ വിവരങ്ങൾ വേണോ?',
      completionDocsVoice:
        'ആധാർ, ബാങ്ക് പാസ്‌ബുക്ക്, ഭൂമി രേഖകൾ, പാടത്തിന്റെ ഫോട്ടോകൾ എന്നിവ കരുതുക.\nകൂടുതൽ വിവരങ്ങൾ വേണോ?',
      completionAskOfficerScreen:
        'ഉദ്യോഗസ്ഥനോട് നിങ്ങൾക്ക് ഇവ ചോദിക്കാം:\n' +
        '1. എന്റെ കൃഷി ഈ സീസണിൽ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ടോ?\n' +
        '2. പാടത്തെ നഷ്ടപരിശോധന എപ്പോഴാണ്?\n' +
        '3. നിലവിലെ നിയമപ്രകാരം എന്ത് സഹായത്തിന് അർഹതയുണ്ട്?\n\n' +
        'കൂടുതൽ വിവരങ്ങൾ വേണോ?',
      completionAskOfficerVoice:
        'കൃഷി രജിസ്ട്രേഷനും പരിശോധന തീയതിയും ഉദ്യോഗസ്ഥനോട് ചോദിച്ച് മനസ്സിലാക്കുക.\nകൂടുതൽ വിവരങ്ങൾ വേണോ?',
      completionAskSaveScreen:
        'ശരി. ഈ സംഭാഷണം കുറിപ്പുകളിൽ സൂക്ഷിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
      completionAskSaveVoice:
        'ശരി!\nഈ സംഭാഷണം കുറിപ്പിൽ സൂക്ഷിക്കണോ?',
      completionSavedScreen: 'നിങ്ങളുടെ സംഭാഷണം കുറിപ്പുകളിൽ സേവ് ചെയ്തു.',
      completionSavedVoice:
        'ശരി! കുറിപ്പിൽ സേവ് ചെയ്തിട്ടുണ്ട്.\nഎപ്പോൾ സഹായം വേണമെങ്കിലും വീണ്ടും സംസാരിക്കൂ.',
      completionDoneScreen:
        'നല്ലത്! എപ്പോൾ സഹായം വേണമെങ്കിലും വീണ്ടും ചോദിക്കൂ. നന്ദി!',
      completionDoneVoice:
        'നല്ലത്! സഹായം ആവശ്യമുള്ളപ്പോൾ വീണ്ടും വരൂ.\nനന്ദി!',
    },
  },
};

export function getAssistantLocalePack(languageId = 'en') {
  const lang = normalizeLanguageId(languageId);
  return ASSISTANT_LOCALE_PACKS[lang] || ASSISTANT_LOCALE_PACKS.en;
}

export function getLocationOptions(languageId, regionId) {
  const lang = normalizeLanguageId(languageId);
  const pack = getAssistantLocalePack(lang);
  const resolvedRegion = getRegionMeta(lang, regionId).regionId;
  return (
    pack.locationOptionsByRegion[resolvedRegion] ||
    Object.values(pack.locationOptionsByRegion)[0] ||
    [pack.labels.otherAreaChip]
  );
}

export function getCropLabel(cropDef, languageId) {
  const lang = normalizeLanguageId(languageId);
  return cropDef.labels[lang] || cropDef.labels.en;
}

export function getSymptomLabel(symptomDef, languageId) {
  const lang = normalizeLanguageId(languageId);
  return symptomDef.labels[lang] || symptomDef.labels.en;
}

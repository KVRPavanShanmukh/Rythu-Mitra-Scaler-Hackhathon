/**
 * Multi-Turn Crop Diversification & Future Risk Prevention Engine for Rythu Mitra.
 *
 * Design principles:
 * - Complete, native, farmer-friendly phrasing across all 5 languages:
 *   English (`en`), Telugu (`te`), Tamil (`ta`), Kannada (`kn`), Malayalam (`ml`).
 * - Strict agricultural safety:
 *   1. Never recommends planting a crop based solely on mandal name.
 *   2. Separates regionally cultivated options, historical ICAR-CRIDA/ANGRAU contingency
 *      references, and current-season sowing suitability requiring local verification.
 *   3. Explicitly highlights uncertainty when soil, irrigation, or season is unknown,
 *      avoids calling any option "best for your land" when critical data is missing,
 *      and directs the farmer to RSK / Krishi Bhavan / KVK / Agriculture Officer checks.
 *   4. Never fabricates crop varieties, seed rates, fertilizer/pesticide dosages,
 *      expected yields, market prices, or profit guarantees.
 *   5. Explicitly notes static offline reference knowledge (no live IMD, ANGRAU,
 *      soil lab, or mandi price retrieval).
 */

import { getAnantapurClarificationOptions, resolveAdministrativeLocation } from './locationContext.js';
import { formatTextInRegionalSlang } from './i18n/regionalVocabulary.js';
import { OFFICIAL_LINKS_BY_LANGUAGE } from './i18n/assistantLocales.js';
import { SPEECH_STYLES } from './tts/speechStyle.js';

const FUTURE_LOSS_ONLY_CUE =
  /((?:future|next)\s*(?:crop|season).*?(?:damage|damaged|loss).*?what\s*(?:should|can)\s*i\s*do|(?:భవిష్యత్తులో|మళ్లీ|వేరే\s*పంట\s*వేసినా).*?(?:నష్టం|దెబ్బతింటే|పోతే).*?(?:ఏం\s*చేయాలి|నేనేం\s*చేయాలి)|(?:அடுத்த|எதிர்கால).*?(?:சேதமானால்|நஷ்டம்).*?(?:என்ன\s*செய்ய|செய்ய\s*வேண்டும்)|(?:ಮುಂದಿನ|ಭವಿಷ್ಯದಲ್ಲಿ).*?(?:ಹಾನಿಯಾದರೆ|ನಷ್ಟ).*?(?:ಏನು\s*ಮಾಡಬೇಕು)|(?:അടുത്ത|ഭാവിയിൽ).*?(?:നശിച്ചാൽ|നഷ്ടം).*?(?:എന്ത്\s*ചെയ്യണം))/i;

const ASKING_WHICH_CROP_CUE =
  /(instead of paddy|which crop|what crop|alternative crop|another crop|వరి కాకుండా|ధాన్యం కాకుండా|వేరే పంట వేద్దాం|ఎటువంటి పంట వేయవచ్చు|ఏ పంట వేయాలి|வேறு பயிர்|எந்த பயிர்|ಬೇರೆ ಬೆಳೆ|ಯಾವ ಬೆಳೆ|മറ്റൊരു വിള|ഏത് വിള)/i;

const PADDY_CUE =
  /(paddy|rice|వరి|ధాన్యం|వడ్లు|நெற்பயிர்|நெல்|ಭತ್ತ|ಬತ್ತ|നെൽകൃഷി|നെല്ല്)/i;

const UNKNOWN_CUE =
  /(don't know|do not know|not sure|unsure|haven't decided|not decided|missing|no idea|తెలియదు|గుర్తులేదు|ఇప్పుడే చెప్పలేను|నిర్ణయించలేదు|అనుకోలేదు|ఖచ్చితంగా తెలియదు|தெரியாது|தெரியவில்லை|நிச்சயமில்லை|முடிவு செய்யவில்லை|ಗೊತ್ತಿಲ್ಲ|ತಿಳಿದಿಲ್ಲ|ಖಚಿತವಾಗಿ ಗೊತ್ತಿಲ್ಲ|ನಿರ್ಧರಿಸಿಲ್ಲ|അറിയില്ല|നിശ്ചയമില്ല|തീരുമാനിച്ചിട്ടില്ല)/i;

export function isDiversificationSpecificQuery(text = '') {
  return FUTURE_LOSS_ONLY_CUE.test(text);
}

const CROP_REASON_CAVEAT = {
  redGram: {
    en: {
      reason: 'deep-rooted dryland pulse suited to moderate or intermittent moisture and risk diversification',
      caveat: 'roots rot quickly if water stands in the field for several days; requires open drainage channels',
    },
    te: {
      reason: 'లోతైన వేర్లు కలిగి తక్కువ లేదా అప్పుడప్పుడు అందే తేమను తట్టుకునే పప్పుధాన్య పంటగా విభజనకు ఉపయోగపడుతుంది',
      caveat: 'పొలంలో చాలా రోజులు నీరు నిలిస్తే వేరు కుళ్ళు వస్తుంది కాబట్టి డ్రైనేజీ చాలా అవసరం',
    },
    ta: {
      reason: 'ஆழமான வேர் அமைப்பு கொண்டதால் குறைந்த ஈரப்பதத்திலும் தாக்குப்பிடித்து பயிர் மாற்றுக்கு உதவும்',
      caveat: 'வயலில் பல நாட்கள் தண்ணீர் தேங்கினால் வேர் அழுகல் வரும்; சரியான வடிகால் கட்டாயம்',
    },
    kn: {
      reason: 'ಆಳವಾದ ಬೇರುಗಳನ್ನು ಹೊಂದಿದ್ದು ಕಡಿಮೆ ಅಥವಾ ಮಧ್ಯಮ ತೇವಾಂಶದಲ್ಲಿ ನಿಲ್ಲುವ ದ್ವಿದಳ ಧಾನ್ಯವಾಗಿ ಬೆಳೆ ವೈವಿಧ್ಯಕ್ಕೆ ಪೂರಕ',
      caveat: 'ಹೊಲದಲ್ಲಿ ಹಲವು ದಿನ ನೀರು ನಿಂತರೆ ಬೇರು ಕೊಳೆ ಬರುವ ಅಪಾಯವಿರುವುದರಿಂದ ಬಸಿಗಾಲುವೆ ಅಗತ್ಯ',
    },
    ml: {
      reason: 'ആഴത്തിലുള്ള വേരുകളുള്ളതിനാൽ കുറഞ്ഞ ഈർപ്പത്തിലും വളരാൻ സഹായിക്കുന്ന പയറുവർഗ്ഗ വിള',
      caveat: 'ദിവസങ്ങളോളം പാടത്ത് വെള്ളം കെട്ടിനിന്നാൽ വേരുചീയൽ ഉണ്ടാകും; നല്ല നീർവാർച്ച വേണം',
    },
  },
  groundnut: {
    en: {
      reason: 'short-to-medium duration oilseed grown across sandy-loam and red soils with dry spells',
      caveat: 'needs well-drained friable soil for pegging and pod health; standing water causes heavy pod rot',
    },
    te: {
      reason: 'ఎర్ర మరియు గరప నేలల్లో తక్కువ నుండి మధ్యకాలంలో పండే నూనెగింజ పంట',
      caveat: 'కాయ ఊడే సమయంలో పొలంలో నీరు నిలవకూడదు; బంక/భారీ నీటి నిల్వ నేలలకు తగదు',
    },
    ta: {
      reason: 'செம்மண் மற்றும் மணல் கலந்த நிலங்களில் குறுகிய முதல் நடுத்தர காலத்தில் சாகுபடி செய்யப்படும் எண்ணெய் வித்துப் பயிர்',
      caveat: 'காய் பிடிக்கும் நேரத்தில் நீர் தேங்கினால் அழுகல் ஏற்படும்; நல்ல வடிகால் உள்ள இலகுவான மண் தேவை',
    },
    kn: {
      reason: 'ಕೆಂಪು ಮತ್ತು ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣಿನಲ್ಲಿ ಒಣ ವಾತಾವರಣಕ್ಕೂ ಹೊಂದಿಕೊಳ್ಳುವ ಎಣ್ಣೆಕಾಳು ಬೆಳೆ',
      caveat: 'ಕಾಯಿ ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ನೀರು ನಿಲ್ಲದ ಸಡಿಲ ಮಣ್ಣು ಅಗತ್ಯ; ಜಿಗುಟು ಹಾಗೂ ಜಲಾವೃತ ಭೂಮಿಗೆ ಸೂಕ್ತವಲ್ಲ',
    },
    ml: {
      reason: 'ചെമ്മണ്ണിലും മണൽ കലർന്ന മണ്ണിലും ഇടത്തരം കാലയളവിൽ പരിഗണിക്കാവുന്ന എണ്ണക്കുരു വിള',
      caveat: 'വെള്ളം കെട്ടിനിൽക്കുന്ന പാടങ്ങളിൽ കായ്കൾ അഴുകാൻ സാധ്യതയുണ്ട്; ഇളക്കമുള്ള നീർവാർച്ചയുള്ള മണ്ണ് വേണം',
    },
  },
  pearlMillet: {
    en: {
      reason: 'hardy dryland cereal with lower water requirement than paddy and faster recovery after moisture breaks',
      caveat: 'excessive stagnant water or intense storms during flowering can cause lodging',
    },
    te: {
      reason: 'వరి కంటే తక్కువ నీటితో పండే తృణధాన్యం మరియు పొడి కాలాలను బాగా తట్టుకుంటుంది',
      caveat: 'పూత దశలో భారీ గాలి, వర్షం లేదా నీటి నిల్వ వస్తే మొక్కలు పడిపోయే అవకాశం ఉంది',
    },
    ta: {
      reason: 'நெல்லை விடக் குறைந்த நீரில் வளரும் வறட்சியைத் தாங்கும் சிறுதானியப் பயிர்',
      caveat: 'பூக்கும் பருவத்தில் அதிக தண்ணீர் தேங்கினாலோ பலத்த காற்றடித்தாலோ பயிர் சாயும் அபாயம் உள்ளது',
    },
    kn: {
      reason: 'ಭತ್ತಕ್ಕಿಂತ ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಬೆಳೆಯುವ ಮತ್ತು ಮಳೆಯ ಅಂತರವನ್ನು ತಡೆಯುವ ಸಿರಿಧಾನ್ಯ',
      caveat: 'ಹೂ ಬಿಡುವ ಸಮಯದಲ್ಲಿ ಹೆಚ್ಚು ನೀರು ನಿಂತರೆ ಅಥವಾ ಜೋರು ಗಾಳಿಗೆ ಪೈರು ಬೀಳುವ ಸಾಧ್ಯತೆ ಇರುತ್ತದೆ',
    },
    ml: {
      reason: 'നെല്ലിനേക്കാൾ കുറഞ്ഞ വെള്ളത്തിൽ വളരുന്ന വരൾച്ചയെ പ്രതിരോധിക്കുന്ന ചെറുധാന്യ വിള',
      caveat: 'പൂവിടുന്ന സമയത്ത് വെള്ളക്കെട്ടോ ശക്തമായ കാറ്റോ ഉണ്ടായാൽ ചെടി ചാഞ്ഞുവീഴാൻ സാധ്യതയുണ്ട്',
    },
  },
  jowar: {
    en: {
      reason: 'versatile millet adapted to red or moisture-retentive black soils across Kharif or Rabi conditions',
      caveat: 'waterlogging slows early growth and heavy storms can lodge tall stands without drainage',
    },
    te: {
      reason: 'ఎర్ర మరియు నల్ల రేగడి నేలల్లో ఖరీఫ్ లేదా రబీ రెండింటిలోనూ సాగు చేయదగిన తృణధాన్యం',
      caveat: 'పొలంలో నీరు నిలిస్తే ఎదుగుదల తగ్గుతుంది; ఎత్తు పెరిగిన దశలో గాలి-వర్షాలకు పడిపోవచ్చు',
    },
    ta: {
      reason: 'செம்மண் மற்றும் கரிசல் மண்ணில் காரீஃப், ரபி இரு பருவங்களிலும் பரிசீலிக்கத்தக்க சிறுதானியம்',
      caveat: 'வயலில் நீர் தேங்கினால் வளர்ச்சி குறையும்; உயரமாக வளர்ந்த நிலையில் காற்றில் சாயக்கூடும்',
    },
    kn: {
      reason: 'ಕೆಂಪು ಮತ್ತು ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ಮುಂಗಾರು ಅಥವಾ ಹಿಂಗಾರು ಹಂಗಾಮಿಗೆ ಪರಿಗಣಿಸಬಹುದಾದ ಪ್ರಮುಖ ಧಾನ್ಯ',
      caveat: 'ನೀರು ನಿಂತರೆ ಆರಂಭಿಕ ಬೆಳವಣಿಗೆ ಕುಂಠಿತವಾಗುತ್ತದೆ ಮತ್ತು ಜೋರು ಗಾಳಿಗೆ ಬೆಳೆ ಬೀಳಬಹುದು',
    },
    ml: {
      reason: 'ചെമ്മണ്ണിലും കരിമണ്ണിലും മഴക്കാലത്തും ശീതകാലത്തും പരിഗണിക്കാവുന്ന കരുത്തുറ്റ ധാന്യവിള',
      caveat: 'വെള്ളം കെട്ടിനിന്നാൽ തുടക്കത്തിൽ വളർച്ച മന്ദഗതിയിലാകും; കാറ്റിൽ ചാഞ്ഞുവീഴാൻ സാധ്യതയുണ്ട്',
    },
  },
  ragi: {
    en: {
      reason: 'resilient small millet useful where limited supplemental water or timely rain is available',
      caveat: 'confirm local variety duration and ensure field slope avoids prolonged flooding',
    },
    te: {
      reason: 'అప్పుడప్పుడు నీరు లేదా సమయానికి వర్షం అందే ప్రాంతాల్లో బలమైన చిరుధాన్యం',
      caveat: 'స్థానికంగా సరైన కాలపరిమితి రకం మరియు మురుగు నీటి పారుదల నిర్ధారించుకోవాలి',
    },
    ta: {
      reason: 'மிதமான நீர்ப்பாசனம் அல்லது சமச்சீர் மழை கிடைக்கும் இடங்களில் பரிசீலிக்கத்தக்க சத்தான சிறுதானியம்',
      caveat: 'உள்ளூர் கால அளவுக்கு ஏற்ற இரகம் மற்றும் நீர் வடியும் வசதியை உறுதிப்படுத்த வேண்டும்',
    },
    kn: {
      reason: 'ಮಧ್ಯಮ ನೀರಾವರಿ ಅಥವಾ ಸಮಯೋಚಿತ ಮಳೆ ಇರುವ ಪ್ರದೇಶಗಳಿಗೆ ತಕ್ಕ ದೃಢ ಸಿರಿಧಾನ್ಯ',
      caveat: 'ಸ್ಥಳೀಯ ಅವಧಿಯ ತಳಿ ಹಾಗೂ ಹೊಲದ ನೀರು ಬಸಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಬೇಕು',
    },
    ml: {
      reason: 'പരിമിതമായ നനയിലോ കൃത്യമായ മഴയിലോ പരിഗണിക്കാവുന്ന പോഷകസമൃദ്ധമായ ചെറുധാന്യം',
      caveat: 'പ്രാദേശിക അനുയോജ്യ ഇനങ്ങളും പാടത്തെ നീർവാർച്ചാ സൗകര്യവും കൃഷിഭവനിൽ ഉറപ്പാക്കണം',
    },
  },
  horseGram: {
    en: {
      reason: 'historical contingency pulse documented for delayed sowings and low-fertility dry conditions',
      caveat: 'vulnerable to prolonged stagnant water; verify sowing timing and local demand first',
    },
    te: {
      reason: 'ఆలస్యంగా పడే వర్షాలకు మరియు తక్కువ సారవంతమైన పొడి భూములకు చారిత్రక ప్రత్యామ్నాయ పప్పుధాన్యం',
      caveat: 'ఎక్కువ రోజులు నీరు నిలవకూడదు; నాటే సమయం మరియు స్థానిక గిరాకీని ముందుగా సరిచూసుకోండి',
    },
    ta: {
      reason: 'தாமதமான மழை மற்றும் குறைந்த வளம் கொண்ட மானாவாரி நிலங்களுக்கான வரலாற்று மாற்றுப் பயறு',
      caveat: 'நீண்ட நாள் தண்ணீர் தேங்கக் கூடாது; விதைப்பு நேரம் மற்றும் உள்ளூர் தேவையை உறுதிப்படுத்தவும்',
    },
    kn: {
      reason: 'ತಡವಾದ ಮಳೆ ಮತ್ತು ಕಡಿಮೆ ಫಲವತ್ತತೆಯ ಒಣ ಭೂಮಿಗಾಗಿ ದಾಖಲಾಗಿರುವ ಸಾಂಪ್ರದಾಯಿಕ ಪರ್ಯಾಯ ದ್ವಿದಳ ಬೆಳೆ',
      caveat: 'ಹೆಚ್ಚು ದಿನ ನೀರು ನಿಂತರೆ ಹಾನಿಯಾಗುತ್ತದೆ; ಬಿತ್ತನೆ ಸಮಯ ಹಾಗೂ ಸ್ಥಳೀಯ ಬೇಡಿಕೆ ಪರಿಶೀಲಿಸಿ',
    },
    ml: {
      reason: 'വൈകിയ മഴയിലും വളക്കൂറ് കുറഞ്ഞ ഉണങ്ങിയ മണ്ണിലും പരിഗണിക്കുന്ന പരമ്പരാഗത പയർവിള',
      caveat: 'ദീർഘനേരം വെള്ളം കെട്ടിനിൽക്കാൻ പാടില്ല; വിതയ്ക്കുന്ന സമയവും വിപണി സാധ്യതയും പരിശോധിക്കണം',
    },
  },
  cowpea: {
    en: {
      reason: 'short-duration pulse option noted in contingency plans for flexible sowing windows and risk spreading',
      caveat: 'sensitive to water stagnation and fungal rot if field drainage is poor',
    },
    te: {
      reason: 'తక్కువ కాలంలో వచ్చే పంటగా ఆలస్యపు సీజన్‌కు మరియు పంట విభజనకు ఉపయోగపడే అపరాల పంట',
      caveat: 'పొలంలో డ్రైనేజీ సరిగా లేకుంటే తేమ ఎక్కువై కుళ్ళు సమస్య రావచ్చు',
    },
    ta: {
      reason: 'குறுகிய காலப் பயிராகப் பயிர் மாற்றம் மற்றும் இடர் பகிர்வுக்குப் பரிசீலிக்கப்படும் பயறு வகை',
      caveat: 'வடிகால் சரியில்லை என்றால் அதிக ஈரப்பதத்தில் அழுகல் நோய் ஏற்பட வாய்ப்புள்ளது',
    },
    kn: {
      reason: 'ಕಡಿಮೆ ಅವಧಿಯ ದ್ವಿದಳ ಬೆಳೆಯಾಗಿ ಬೆಳೆ ಬದಲಾವಣೆ ಮತ್ತು ಅಪಾಯ ಹಂಚಿಕೆಗೆ ಪರಿಗಣಿಸಬಹುದು',
      caveat: 'ಬಸಿಗಾಲುವೆ ಸರಿಯಾಗಿಲ್ಲದಿದ್ದರೆ ತೇವಾಂಶದಿಂದ ಕೊಳೆ ರೋಗದ ತೊಂದರೆ ಕಾಣಿಸಿಕೊಳ್ಳಬಹುದು',
    },
    ml: {
      reason: 'ചുരുങ്ങിയ കാലയളവിൽ വിളവ് നൽകുന്നതിനാൽ വിളമാറ്റത്തിനും നഷ്ടസാധ്യത കുറയ്ക്കാനും പരിഗണിക്കാവുന്ന പയർവിള',
      caveat: 'നീർവാർച്ച കുറഞ്ഞ പാടങ്ങളിൽ ഈർപ്പം കൂടി അഴുകൽ രോഗത്തിന് സാധ്യതയുണ്ട്',
    },
  },
  clusterBean: {
    en: {
      reason: 'contingency drought-hardy legume suited to sandy or light-textured soils under erratic rain',
      caveat: 'requires good drainage and confirmed local buyer/market uptake before planting',
    },
    te: {
      reason: 'అస్థిర వర్షాలు మరియు తేలికపాటి ఎర్ర/ఇసుక నేలల్లో సాగుకు పరిశీలించే ప్రత్యామ్నాయ పంట',
      caveat: 'నీరు నిలవని నేల అవసరం మరియు విత్తే ముందే స్థానిక మార్కెట్/కొనుగోలు సదుపాయం చూడాలి',
    },
    ta: {
      reason: 'மழை மாறுபாடு உள்ள லேசான மணல் கலந்த நிலங்களில் பரிசீலிக்கப்படும் வறட்சித் தாங்கும் பயிர்',
      caveat: 'நல்ல வடிகால் அவசியம்; விதைப்பதற்கு முன் உள்ளூர் சந்தை வாய்ப்பை உறுதி செய்ய வேண்டும்',
    },
    kn: {
      reason: 'ಅನಿಶ್ಚಿತ ಮಳೆಯ ಹಗುರ ಅಥವಾ ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣಿನಲ್ಲಿ ಪರಿಗಣಿಸಬಹುದಾದ ಒಣಹವೆ ತಾಳುವ ಬೆಳೆ',
      caveat: 'ನೀರು ನಿಲ್ಲದ ಭೂಮಿ ಬೇಕು ಹಾಗೂ ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಸ್ಥಳೀಯ ಮಾರಾಟ ವ್ಯವಸ್ಥೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಬೇಕು',
    },
    ml: {
      reason: 'മഴയുടെ അനിശ്ചിതത്വമുള്ള ഇളക്കമുള്ള മണ്ണിൽ പരിഗണിക്കാവുന്ന വരൾച്ച പ്രതിരോധ വിള',
      caveat: 'വെള്ളം കെട്ടിനിൽക്കാത്ത മണ്ണും വിതയ്ക്കുന്നതിന് മുമ്പ് പ്രാദേശിക വിപണി സാധ്യതയും ഉറപ്പാക്കണം',
    },
  },
  greenGram: {
    en: {
      reason: 'short-duration pulse aiding soil nitrogen balance and split-plot diversification',
      caveat: 'pods spoil quickly if heavy rain hits at maturity or water stagnates around roots',
    },
    te: {
      reason: 'తక్కువ కాలంలో పండే పప్పుధాన్యంగా నేల సారం కాపాడటానికి మరియు విభజనకు తోడ్పడుతుంది',
      caveat: 'కోత సమయంలో వర్షం పడితే కాయలు దెబ్బతింటాయి; పొలంలో నీరు నిలవకూడదు',
    },
    ta: {
      reason: 'மண் வளத்தைக் காக்கும் குறுகிய காலப் பயறு வகையாகவும் பயிர் பிரிப்புக்கும் உதவும்',
      caveat: 'முதிர்ச்சிப் பருவத்தில் மழை அல்லது நீர் தேக்கம் ஏற்பட்டால் காய்கள் பாதிக்கப்படலாம்',
    },
    kn: {
      reason: 'ಕಡಿಮೆ ಅವಧಿಯ ದ್ವಿದಳ ಧಾನ್ಯವಾಗಿ ಮಣ್ಣಿನ ಸಾರ ಉಳಿಸಲು ಮತ್ತು ಬೆಳೆ ವಿಭಜನೆಗೆ ಸಹಕಾರಿ',
      caveat: 'ಕೊಯ್ಲು ಸಮಯದಲ್ಲಿ ಮಳೆ ಅಥವಾ ಹೊಲದಲ್ಲಿ ನೀರು ನಿಂತರೆ ಕಾಯಿ ಹಾನಿಯಾಗುವ ಅಪಾಯವಿದೆ',
    },
    ml: {
      reason: 'മണ്ണിന്റെ ഫലഭൂയിഷ്ഠി നിലനിർത്താനും ഹ്രസ്വകാല വിളമാറ്റത്തിനും സഹായിക്കുന്ന പയറുവർഗ്ഗം',
      caveat: 'വിളവെടുപ്പ് സമയത്ത് കനത്ത മഴയോ വെള്ളക്കെട്ടോ ഉണ്ടായാൽ കായ്കൾ നശിക്കാനിടയുണ്ട്',
    },
  },
  cotton: {
    en: {
      reason: 'long-duration crop grown in black moisture-retentive soils where assured water & drainage exist',
      caveat: 'higher input duration and root sensitivity under poor drainage; verify local pest/water feasibility',
    },
    te: {
      reason: 'నల్ల రేగడి నేలల్లో సరిపడా నీటి పారుదల, డ్రైనేజీ ఉంటే పరిశీలించదగిన పంట',
      caveat: 'నీరు నిలిస్తే వేర్లు దెబ్బతింటాయి మరియు ఎక్కువ కాలం సాగు ఖర్చులను స్థానికంగా అంచనా వేయాలి',
    },
    ta: {
      reason: 'நல்ல வடிகாலுடன் கூடிய கரிசல் மண்ணில் போதுமான நீர் வசதி இருந்தால் பரிசீலிக்கப்படும் பயிர்',
      caveat: 'தண்ணீர் தேங்கினால் வேர் பாதிக்கப்படும்; சாகுபடிச் செலவையும் உள்ளூர் சூழலையும் சரிபார்க்க வேண்டும்',
    },
    kn: {
      reason: 'ಉತ್ತಮ ಬಸಿಗಾಲುವೆ ಇರುವ ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ಸಾಕಷ್ಟು ನೀರು ಇದ್ದರೆ ಪರಿಗಣಿಸಬಹುದಾದ ಬೆಳೆ',
      caveat: 'ನೀರು ನಿಂತರೆ ಬೇರುಗಳು ಹಾನಿಯಾಗುತ್ತವೆ; ದೀರ್ಘಾವಧಿ ಖರ್ಚು ಮತ್ತು ಸ್ಥಳೀಯ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು',
    },
    ml: {
      reason: 'നല്ല നീർവാർച്ചയുള്ള കരിമണ്ണിലും മതിയായ നന സൗകര്യമുണ്ടെങ്കിൽ പരിഗണിക്കാവുന്ന വിള',
      caveat: 'വെള്ളം കെട്ടിനിന്നാൽ വേര് നശിക്കും; ദീർഘകാല ചെലവും പ്രാദേശിക സാഹചര്യവും പരിശോധിക്കണം',
    },
  },
  paddy: {
    en: {
      reason: 'suitable strictly where reliable irrigation, flat bunding, and safe drainage outlets already exist',
      caveat: 'repeat heavy-rain flooding poses high loss risk again unless drainage and sowing timing are verified locally',
    },
    te: {
      reason: 'నమ్మకమైన నీటి వనరు, గట్ల పటిష్టత మరియు అదనపు నీరు బయటకు వెళ్లే డ్రైనేజీ ఉన్నప్పుడే పరిశీలించాలి',
      caveat: 'గతంలో భారీ వర్షాలతో వరి నష్టపోయినందున డ్రైనేజీ మెరుగుపరచకుండా మళ్లీ మొత్తం వరి వేయడం ప్రమాదకరం',
    },
    ta: {
      reason: 'நம்பகமான நீர்ப்பாசனமும் அதிகப்படியான மழைநீர் வெளியேறும் வடிகால் வசதியும் இருந்தால் மட்டுமே பரிசீலிக்கலாம்',
      caveat: 'முன்பு கனமழையால் நெல் சேதமடைந்ததால், வடிகால் வசதியைச் சரிபார்க்காமல் மீண்டும் முழு வயலிலும் போடுவது ஆபத்து',
    },
    kn: {
      reason: 'ನಿರಂತರ ನೀರಾವರಿ ಹಾಗೂ ಹೆಚ್ಚುವರಿ ನೀರು ಹೊರಹೋಗುವ ಸುರಕ್ಷಿತ ಬಸಿಗಾಲುವೆ ಇದ್ದಲ್ಲಿ ಮಾತ್ರ ಪರಿಗಣಿಸಬಹುದು',
      caveat: 'ಹಿಂದೆ ಭಾರಿ ಮಳೆಯಿಂದ ಭತ್ತ ಹಾನಿಯಾದ ಕಾರಣ, ನೀರು ಬಸಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆ ಸರಿಪಡಿಸದೆ ಮತ್ತೆ ಸಂಪೂರ್ಣ ಭತ್ತ ಹಾಕುವುದು ಅಪಾಯಕಾರಿ',
    },
    ml: {
      reason: 'ഉറപ്പുള്ള ജലസേചനവും അധിക വെള്ളം ഒഴുകിപ്പോകാൻ കൃത്യമായ നീർവാർച്ചയും ഉണ്ടെങ്കിൽ മാത്രം പരിഗണിക്കാം',
      caveat: 'മുമ്പ് കനത്ത മഴയിൽ നെല്ല് നശിച്ചതിനാൽ, നീർവാർച്ച ഉറപ്പാക്കാതെ വീണ്ടും മുഴുവൻ പാടത്തും നെല്ല് ചെയ്യുന്നത് അപകടകരമാണ്',
    },
  },
};

const LOCALE_PACK = {
  en: {
    topicLabel: 'Next-Crop & Risk Planning',
    cropsLabel: {
      paddy: 'Paddy',
      redGram: 'Red gram (Pigeonpea)',
      groundnut: 'Groundnut',
      pearlMillet: 'Pearl millet (Bajra)',
      jowar: 'Jowar (Sorghum)',
      ragi: 'Ragi (Finger millet)',
      horseGram: 'Horse gram',
      cowpea: 'Cowpea',
      clusterBean: 'Cluster bean',
      cotton: 'Cotton',
      greenGram: 'Green gram / Pulses',
    },
    irrigationOptions: [
      'Rainfed only',
      'Borewell',
      'Canal',
      'Tank',
      'Limited irrigation (or limited borewell)',
      "I don't know",
    ],
    soilOptions: [
      'Red soil',
      'Black soil',
      'Sandy soil',
      "I don't know",
    ],
    acresOptions: [
      'Up to 1 acre',
      '1–3 acres',
      '3–5 acres',
      'More than 5 acres',
      "I don't know",
    ],
    seasonOptions: [
      'Kharif / Monsoon (Jun–Sep)',
      'Rabi / Post-monsoon (Oct–Feb)',
      'Summer (Mar–May)',
      "I don't know",
    ],
    waterloggingOptions: [
      'Water remained standing for several days',
      'Water flowed through the field',
      'Crop lodged due to heavy rain and wind',
      "Other / I don't know",
    ],
    pestAndDrainageOptions: [
      'Leaf/stem/sucking pests destroyed crop, and water stagnates during rain',
      'Pests/disease destroyed crop, and field drains quickly without standing water',
      'Pests plus flood/runoff risk in my field',
      "Other / I don't know",
    ],
    completionOptions: [
      'Future crop-loss action checklist',
      'Show official agriculture websites',
      'Ask another farming question',
    ],
    insuranceSecondaryNote:
      'Optional Crop Insurance Note (for upcoming crop): Before the notified sowing cut-off date, ask your Rythu Seva Kendra / bank / CSC about enrolling under PMFBY (portal pmfby.gov.in lists helpline 14447).',
    askClarifyAnantapurScreen:
      'Hello! I understand you want to avoid future losses and plan safer next crops rather than repeating compensation questions.\n\nSince Anantapuramu district was reorganized in April 2022 (forming Sri Sathya Sai district from parts of erstwhile Anantapuramu), could you clarify whether your farm falls in present-day Anantapuramu district, the Sri Sathya Sai / Rayalaseema belt, or specify your mandal/village?',
    askClarifyAnantapurVoice:
      'I understand you want to plan safer next crops rather than discuss compensation. Please clarify whether your land falls in present-day Anantapuramu district, Sri Sathya Sai belt, or name your mandal.',
    lossCauseIntro: {
      rain: (cropWord) => `Hello! I am truly sorry that heavy rain damaged your ${cropWord}.`,
      pest: (cropWord) => `Hello! I am truly sorry that pests or insects destroyed your ${cropWord}.`,
      drought: (cropWord) => `Hello! I am truly sorry that drought or moisture shortage damaged your ${cropWord}.`,
      unknown: (cropWord) => `Hello! I am truly sorry that your ${cropWord} was damaged.`,
    },
    finalIntro: {
      rain: 'I understand how painful severe rain loss is, and here is your step-by-step planning summary rather than repeating compensation questions.',
      pest: 'I understand how frustrating sudden pest/insect crop loss is, and here is your step-by-step crop rotation & protection summary rather than repeating compensation questions.',
      drought: 'I understand how painful moisture-stress crop loss is, and here is your step-by-step resilient crop planning summary.',
      unknown: 'Here is your step-by-step next-crop and risk-reduction planning summary rather than repeating compensation questions.',
    },
    step1FirstScreen: ({ locText, previousWasPaddy, isAnantapurBelt, priorLossCause = 'unknown' }) => {
      const cropWord = previousWasPaddy ? 'paddy crop' : 'previous crop';
      const introFn = LOCALE_PACK.en.lossCauseIntro[priorLossCause] || LOCALE_PACK.en.lossCauseIntro.unknown;
      return `${introFn(cropWord)} Instead of repeating compensation questions, let us plan safer crop choices and precautions to reduce future risk.${
        locText ? `\n\nConfirmed location: ${locText}. ` : '\n\n'
      }${
        isAnantapurBelt
          ? 'Note that even within the same mandal or belt, soils, drainage, and water reliability differ field by field, so we will not recommend planting any crop based on location name alone until we understand your field conditions.'
          : 'Because soil texture, drainage, and water availability vary from field to field even within one mandal, we must check your land conditions before narrowing down candidate crops.'
      }\n\nFirst, please tell me one detail: what is the irrigation availability on your field?`;
    },
    step1FirstVoice: ({ locText }) =>
      `I am sorry your crop was damaged. Without repeating compensation questions, let us check your field conditions${
        locText ? ` in ${locText}` : ''
      } before choosing next-season options. First, is your field rainfed only, borewell, canal, tank, or limited irrigation?`,
    askLocationPrompt:
      'Please type or speak your exact mandal, village, or district name so I can note your location accurately.',
    askSoilPrompt: (irrLabel) =>
      `Got it (${irrLabel}). Now tell me about your soil: is it mostly red soil, black soil, sandy soil, or are you not sure?`,
    askAcresPrompt: (soilLabel) =>
      `${soilLabel === 'unknown' ? 'No problem at all if the exact soil type is unknown — I will highlight this uncertainty clearly and keep safe local verification steps.' : `Noted: ${soilLabel}.`} Approximately how many acres is your farm?`,
    askSeasonPrompt: (acresLabel) =>
      `Understood (${acresLabel}). Which sowing season or approximate month are you planning to plant the next crop?`,
    askWaterloggingPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'Noted that the sowing season is not finalized yet — I will include a seasonal verification warning.' : `Noted (${seasonLabel}).`} Looking back at the heavy-rain damage, what happened most on your field?`,
    askPestAndDrainagePrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'Noted that the sowing season is not finalized yet — I will include a seasonal verification warning.' : `Noted (${seasonLabel}).`} Looking back at the pest damage you mentioned, what was the main field condition (and does water stand in your field when floods/rains hit)?`,
    askFieldDrainageNeutralPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'Noted that the sowing season is not finalized yet.' : `Noted (${seasonLabel}).`} How does your field handle heavy rain or water drainage?`,
    pestPrecautionsBlock:
      `• Pest-Cycle & Flood Resilience Precautions:\n` +
      `  – Break the pest cycle by avoiding the exact same crop or same botanical host family back-to-back.\n` +
      `  – Clean field bunds/crop residues before sowing and ask your RSK / Agriculture Officer for locally pest-tolerant varieties suited to your soil (never spray unverified chemical mixes).\n`,
    futureLossChecklistScreen: (hasLoc) =>
      `Immediate Action Checklist If a Future Crop Is Damaged${hasLoc ? ` (${hasLoc})` : ''}:\n\n1. Document evidence early: take clear, dated photos/videos across multiple parts of the damaged field before clearing.\n2. Record key details: note the weather date, crop stage, damage type (standing water, runoff washout, lodging, or post-rain disease), and approximate affected acres.\n3. Report locally right away: inform your nearest Rythu Seva Kendra (RSK) / Agriculture Officer promptly and keep sowing/crop registration records handy.\n4. Conditional insurance step (only if enrolled): if your crop has an active policy (such as PMFBY), inform the insurer/bank or check reporting rules via official PMFBY channels (pmfby.gov.in lists helpline 14447 — verify current rules and timelines for your policy window).\n5. Keep copies/acknowledgements of every submission. Notice: relief or insurance payouts depend strictly on official rules and field assessment and are never guaranteed beforehand.`,
    futureLossChecklistVoice:
      'If a future crop is damaged, take clear dated photos right away, note the date, crop stage, and affected acres, and report promptly to your Rythu Seva Kendra or Agriculture Officer. If the crop is insured, notify the insurer or check PMFBY 14447 within the policy window.',
    officialLinksScreen:
      'Official ICAR-CRIDA, agricultural university (ANGRAU / state university), and agriculture department portals are listed below. Please verify active seasonal advisories locally with your Rythu Seva Kendra / Agriculture Officer.',
    officialLinksVoice:
      'Official agriculture portals are displayed on your screen. Verify seasonal advisories directly with your local Rythu Seva Kendra.',
    askAnotherPrompt:
      'Sure — tap "Ask a Custom Question" or speak/type any follow-up question about soil testing, seeds, drainage, schemes, or insurance.',
    icarLinkTitle: 'ICAR-CRIDA Agricultural Contingency Plans (icar-crida.res.in)',
    icarLinkDesc: 'Historical district weather-aberration and drought/rain contingency reference.',
    notProvidedLabel: 'Not known / Not specified',
    fieldLabels: {
      location: 'Location',
      irrigation: 'Irrigation',
      soil: 'Soil',
      acres: 'Farm size',
      season: 'Sowing season',
      waterlogging: 'Rain damage pattern',
      pestHistory: 'Pest & field drainage condition',
    },
  },
  te: {
    topicLabel: 'ప్రత్యామ్నాయ పంట & భవిష్యత్తు జాగ్రత్తలు',
    cropsLabel: {
      paddy: 'వరి',
      redGram: 'కందులు (రెడ్ గ్రామ్)',
      groundnut: 'వేరుశనగ',
      pearlMillet: 'సజ్జలు',
      jowar: 'జొన్నలు',
      ragi: 'రాగులు',
      horseGram: 'ఉలవలు',
      cowpea: 'అలసందలు',
      clusterBean: 'గోరుచిక్కుడు',
      cotton: 'పత్తి',
      greenGram: 'పెసలు / అపరాలు',
    },
    irrigationOptions: [
      'పూర్తిగా వర్షాధారం',
      'బోరు బావి ఉంది',
      'కాలువ నీరు',
      'చెరువు నీరు',
      'కొద్దిపాటి నీరు మాత్రమే',
      'తెలియదు',
    ],
    soilOptions: [
      'ఎర్ర నేల',
      'నల్ల రేగడి నేల',
      'ఇసుక / గరప నేల',
      'తెలియదు',
    ],
    acresOptions: [
      '1 ఎకరా లోపు',
      '1–3 ఎకరాలు',
      '3–5 ఎకరాలు',
      '5 ఎకరాలకు పైగా',
      'తెలియదు',
    ],
    seasonOptions: [
      'ఖరీఫ్ / వర్షాకాలం (జూన్–సెప్టెంబర్)',
      'రబీ / శీతాకాలం (అక్టోబర్–ఫిబ్రవరి)',
      'వేసవి (మార్చి–మే)',
      'తెలియదు',
    ],
    waterloggingOptions: [
      'పొలంలో చాలా రోజులు నీరు నిలిచిపోయింది',
      'పొలం మీదుగా నీరు ప్రవహించి కొట్టుకుపోయింది',
      'భారీ వర్షం, గాలి వల్ల పంట పడిపోయింది',
      'ఇతర కారణం / తెలియదు',
    ],
    pestAndDrainageOptions: [
      'పురుగులు పంటను నాశనం చేశాయి, అలాగే వర్షం పడితే పొలంలో నీరు నిలుస్తుంది',
      'పురుగులు మాత్రమే నష్టం చేశాయి, పొలంలో నీరు త్వరగా పోతుంది',
      'పురుగులతో పాటు వరద / నీటి ప్రవాహ ప్రమాదం కూడా ఉంది',
      'ఇతర కారణం / తెలియదు',
    ],
    completionOptions: [
      'భవిష్యత్తులో నష్టం వస్తే ఏం చేయాలో చెక్‌లిస్ట్ చూపించు',
      'అధికారిక వ్యవసాయ వెబ్సైట్లు చూపించు',
      'మరో వ్యవసాయ ప్రశ్న అడగండి',
    ],
    insuranceSecondaryNote:
      'వచ్చే పంట బీమా కోసం అదనపు సమాచారం: పంట వేసే ముందే (నోటిఫై చేసిన గడువు లోపల) మీ రైతు సేవా కేంద్రం (RSK), బ్యాంక్ లేదా CSC వద్ద PMFBY బీమా వివరాలు కనుక్కోండి. అధికారిక పోర్టల్ pmfby.gov.in లో హెల్ప్‌లైన్ 14447 వివరాలు కూడా చూసుకోవచ్చు.',
    askClarifyAnantapurScreen:
      'నమస్కారం అన్నయ్యా. మీరు పరిహారం గురించి కాకుండా వచ్చే పంట మరియు నష్టం రాకుండా తీసుకోవాల్సిన జాగ్రత్తల గురించి అడుగుతున్నారని అర్థమైంది.\n\nఏప్రిల్ 2022లో ఉమ్మడి అనంతపురం జిల్లా నుంచి శ్రీ సత్యసాయి జిల్లా ఏర్పడినందున, మీ పొలం ప్రస్తుత అనంతపురము జిల్లాలోకి వస్తుందా, శ్రీ సత్యసాయి జిల్లా ప్రాంతం (ఉదా: ధర్మవరం) లోకి వస్తుందా, లేక మీ మండలం పేరు స్పష్టంగా చెప్తారా?',
    askClarifyAnantapurVoice:
      'నమస్కారం అన్నయ్యా. మీరు వచ్చే పంట గురించి అడుగుతున్నారని అర్థమైంది. మీ పొలం ప్రస్తుత అనంతపురము జిల్లాలో ఉందా, లేక శ్రీ సత్యసాయి జిల్లా వైపు ఉన్న మీ మండలం పేరు చెప్తారా?',
    lossCauseIntro: {
      rain: (cropWord) => `నమస్కారం అన్నయ్యా. మీ ${cropWord} భారీ వర్షాల వల్ల నష్టపోయిందని అర్థమైంది.`,
      pest: (cropWord) => `నమస్కారం అన్నయ్యా. మీ ${cropWord} పురుగులు / తెగుళ్ల వల్ల నష్టపోయిందని అర్థమైంది.`,
      drought: (cropWord) => `నమస్కారం అన్నయ్యా. మీ ${cropWord} కరువు / తేమ లోపం వల్ల నష్టపోయిందని అర్థమైంది.`,
      unknown: (cropWord) => `నమస్కారం అన్నయ్యా. మీ ${cropWord} నష్టపోయిందని అర్థమైంది.`,
    },
    finalIntro: {
      rain: 'భారీ వర్షం వల్ల పంట నష్టపోవడం చాలా బాధాకరం. పరిహారం ప్రశ్నలు మళ్లీ అడగకుండా, మీ పొలం వివరాల ఆధారంగా వచ్చే పంట ప్రణాళిక ఇక్కడ ఇస్తున్నాము:',
      pest: 'పురుగుల దాడితో పంట నష్టపోవడం చాలా బాధాకరం. పరిహారం ప్రశ్నలు మళ్లీ అడగకుండా, పురుగుల చక్రాన్ని ఆపేలా మరియు మీ పొలం వివరాలకు తగినట్లుగా వచ్చే పంట ప్రణాళిక ఇక్కడ ఇస్తున్నాము:',
      drought: 'నీటి ఎద్దడితో పంట నష్టపోవడం బాధాకరం. మీ పొలం వివరాల ఆధారంగా తట్టుకుని నిలబడే వచ్చే పంట ప్రణాళిక ఇక్కడ ఇస్తున్నాము:',
      unknown: 'పరిహారం ప్రశ్నలు మళ్లీ అడగకుండా, మీ పొలం వివరాల ఆధారంగా వచ్చే పంట ప్రణాళిక ఇక్కడ ఇస్తున్నాము:',
    },
    step1FirstScreen: ({ locText, previousWasPaddy, isAnantapurBelt, isSriSathyaSai, priorLossCause = 'unknown' }) => {
      const cropWord = previousWasPaddy ? 'వరి పంట' : 'ముందటి పంట';
      const introFn = LOCALE_PACK.te.lossCauseIntro[priorLossCause] || LOCALE_PACK.te.lossCauseIntro.unknown;
      return `${introFn(cropWord)} మీకు పరిహారం గురించి మళ్లీ మళ్లీ అడగకుండా, వచ్చే పంటలో నష్టం తగ్గించుకోవడానికి సరైన ప్రణాళిక చూద్దాం.${
        locText
          ? `\n\nమీరు చెప్పిన ప్రాంతం: ${locText}${isSriSathyaSai ? ' (ఏప్రిల్ 2022లో ఉమ్మడి అనంతపురం జిల్లా నుండి ఏర్పడిన జిల్లా)' : ''}. `
          : '\n\n'
      }${
        isAnantapurBelt
          ? 'ఒకే మండలం లోపల కూడా ప్రతి పొలానికి నేల రకం, నీటి వసతి, డ్రైనేజీ పరిస్థితులు వేర్వేరుగా ఉంటాయి కాబట్టి కేవలం ఊరు/మండలం పేరుతోనే పంటను సిఫారసు చేయకూడదు.'
          : 'ప్రతి పొలంలో నేల రకం, నీటి సౌకర్యం, మురుగు నీరు పోయే వీలు మారుతుంది కాబట్టి ముందుగా మీ పొలం వివరాలు తెలుసుకున్న తర్వాతే పంటలను పరిశీలించాలి.'
      }\n\nముందుగా ఒక విషయం చెప్పండి అన్నయ్యా: మీ భూమిలో నీటి సౌకర్యం ఎలా ఉంది? పూర్తిగా వర్షాధారమా, బోరు బావి ఉందా, లేక కాలువ నీరు అందుతుందా?`;
    },
    step1FirstVoice: ({ locText, isSriSathyaSai }) =>
      `నమస్కారం అన్నయ్యా. మీ పంట నష్టపోయిందని అర్థమైంది. పరిహారం గురించి కాకుండా వచ్చే పంటలో నష్టం తగ్గించుకోవడానికి మీ పొలం పరిస్థితి తెలుసుకుందాం.${
        isSriSathyaSai ? ` ${locText} ప్రాంతం నోట్ చేసుకున్నాను.` : locText ? ` ${locText} ప్రాంతం నోట్ చేసుకున్నాను.` : ''
      } ముందుగా మీ భూమిలో నీటి సౌకర్యం పూర్తిగా వర్షాధారమా, బోరు బావి ఉందా, లేక కాలువ నీరు ఉందా చెప్పండి?`,
    askLocationPrompt:
      'మీ పొలం ఉన్న మండలం, గ్రామం లేదా జిల్లా పేరు స్పష్టంగా చెప్పండి అన్నయ్యా.',
    askSoilPrompt: (irrLabel) =>
      `సరే, మీ నీటి సౌకర్యం (${irrLabel}) నోట్ చేసుకున్నాను.\n\nఇప్పుడు రెండో ప్రశ్న: మీ పొలం నేల రకం ఏమిటి? ఎర్ర నేలా, నల్ల రేగడి నేలా, ఇసుక నేలా, లేక ఖచ్చితంగా తెలియదా?`,
    askAcresPrompt: (soilLabel) =>
      `${soilLabel === 'unknown' ? 'నేల రకం ఖచ్చితంగా తెలియకపోయినా పరవాలేదు — ఈ అనిశ్చితిని స్పష్టంగా చెప్పి స్థానిక RSK తనిఖీ సూచిస్తాను.' : `మీరు చెప్పిన నేల రకం (${soilLabel}) నోట్ చేసుకున్నాను.`}\n\nఇప్పుడు మూడో ప్రశ్న: మీ పొలం మొత్తం ఎన్ని ఎకరాలు ఉంటుంది?`,
    askSeasonPrompt: (acresLabel) =>
      `బాగుంది (${acresLabel}). వచ్చే పంటను మీరు ఏ సీజన్ లేదా ఏ నెలలో వేద్దాం అనుకుంటున్నారు?`,
    askWaterloggingPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'సీజన్ ఇంకా ఖరారు కాలేదని నోట్ చేసుకున్నాను.' : `సరే (${seasonLabel}).`} ముందటి భారీ వర్షాల్లో మీ పొలంలో పంట నష్టం ప్రధానంగా దేనివల్ల జరిగింది?`,
    askPestAndDrainagePrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'సీజన్ ఇంకా ఖరారు కాలేదని నోట్ చేసుకున్నాను.' : `సరే (${seasonLabel}).`} గత పంటలో పురుగుల నష్టం జరిగిందని చెప్పారు కదా — మీ పొలంలో ప్రధానంగా పరిస్థితి ఎలా ఉంది, అలాగే వర్షం లేదా వరద వస్తే నీరు నిలుస్తుందా?`,
    askFieldDrainageNeutralPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'సీజన్ ఇంకా ఖరారు కాలేదని నోట్ చేసుకున్నాను.' : `సరే (${seasonLabel}).`} మీ పొలంలో భారీ వర్షాలు లేదా వరద వచ్చినప్పుడు నీరు ఎలా పోతుంది?`,
    pestPrecautionsBlock:
      `• పురుగుల నివారణ & వరద తట్టుకునే జాగ్రత్తలు:\n` +
      `  – ఒకే జాతి పంటను మళ్లీ మళ్లీ వేయకుండా పంట మార్పిడి (Crop Rotation) చేయడం వల్ల పాత పురుగుల చక్రం తెగిపోతుంది.\n` +
      `  – విత్తే ముందే గట్లపై కలుపు, పాత పంట అవశేషాలు శుభ్రం చేసి, మీ ప్రాంతానికి తగిన తట్టుకునే విత్తన రకాలను RSK / వ్యవసాయ అధికారితో నిర్ధారించుకోండి (పొలం చూడకుండా మందులు వాడవద్దు).\n`,
    futureLossChecklistScreen: (hasLoc) =>
      `భవిష్యత్తులో వేరే పంట వేసినా నష్టం జరిగితే వెంటనే చేయాల్సిన పనులు${hasLoc ? ` (${hasLoc})` : ''}:\n\n1. వెంటనే ఆధారాలు తీయండి: పొలం శుభ్రం చేసే ముందే నష్టం జరిగిన భాగాలను తేదీ కనబడేలా ఫోటోలు/వీడియో తీయండి.\n2. వివరాలు రాసిపెట్టుకోండి: వర్షం/తుఫాను పడిన తేదీ, పంట ఏ దశలో ఉందో, ఏ రకమైన నష్టం (నీరు నిలవడమా, కొట్టుకుపోవడమా, గాలికి పడిపోవడమా) మరియు సుమారు ఎకరాల విస్తీర్ణం నోట్ చేసుకోండి.\n3. స్థానికంగా వెంటనే తెలపండి: సమీపంలోని రైతు సేవా కేంద్రం (RSK) / వ్యవసాయ అధికారికి ఆలస్యం చేయకుండా తెలియజేసి, ఈ-క్రాప్ నమోదు వివరాలు సరిచూసుకోండి.\n4. పంట బీమా ఉన్నట్లయితే మాత్రమే (షరతు): ఆ పంటకు యాక్టివ్ బీమా (PMFBY వంటిది) ఉంటేనే, పాలసీ గడువు లోపు మీ బ్యాంక్/బీమా సంస్థ లేదా అధికారిక PMFBY పోర్టల్ (pmfby.gov.in లో 14447 హెల్ప్‌లైన్ ఇవ్వబడింది — మీ పాలసీకి వర్తించే ప్రస్తుత నియమాలు సరిచూసుకోండి) ద్వారా వెంటనే రిపోర్ట్ చేయండి.\n5. రసీదులు భద్రపరచండి. గమనిక: ప్రభుత్వ పరిహారం లేదా బీమా సొమ్ము ఎవరికీ ముందుగా హామీ ఇవ్వబడదు — పూర్తిగా అధికారిక తనిఖీ, నిబంధనలపై ఆధారపడి ఉంటుంది.`,
    futureLossChecklistVoice:
      'భవిష్యత్తులో పంటకు నష్టం జరిగితే వెంటనే తేదీతో ఫోటోలు తీసి, పంట దశ మరియు విస్తీర్ణం రాసి రైతు సేవా కేంద్రం లేదా వ్యవసాయ అధికారికి తెలపండి. ఆ పంటకు బీమా ఉంటేనే పాలసీ గడువు లోపు బ్యాంక్ లేదా PMFBY 14447 ద్వారా రిపోర్ట్ చేయండి.',
    officialLinksScreen:
      'అధికారిక వ్యవసాయ విశ్వవిద్యాలయం (ANGRAU), ICAR-CRIDA మరియు రాష్ట్ర వ్యవసాయ శాఖ వెబ్సైట్లు కింద ఇవ్వబడ్డాయి. మీ మండల పరిస్థితులకు తగిన ప్రస్తుత సీజన్ సలహా కోసం మీ రైతు సేవా కేంద్రాన్ని కూడా సంప్రదించండి.',
    officialLinksVoice:
      'అధికారిక వ్యవసాయ వెబ్సైట్లు తెరపై ఇచ్చాము. ప్రస్తుత సీజన్ సిఫారసుల కోసం మీ రైతు సేవా కేంద్రంలో సరిచూసుకోండి.',
    askAnotherPrompt:
      'సరే అన్నయ్యా, మీకు మట్టి పరీక్ష, విత్తనాలు, నీటి పారుదల లేదా బీమా గురించి ఇంకేదైనా సందేహం ఉంటే మాట్లాడండి లేదా టైప్ చేసి అడగండి.',
    icarLinkTitle: 'ICAR-CRIDA వ్యవసాయ ఆపత్కాలీన ప్రణాళికలు (icar-crida.res.in)',
    icarLinkDesc: 'జిల్లా స్థాయి వర్షపాత మార్పులు మరియు కరువు/అతివృష్టి చారిత్రక సూచనలు.',
    notProvidedLabel: 'తెలియదు / నిర్ధారించలేదు',
    fieldLabels: {
      location: 'ప్రాంతం',
      irrigation: 'నీటి సౌకర్యం',
      soil: 'నేల రకం',
      acres: 'విస్తీర్ణం',
      season: 'విత్తే సీజన్',
      waterlogging: 'వర్ష నష్ట విధానం',
      pestHistory: 'పురుగులు & డ్రైనేజీ స్థితి',
    },
  },
  ta: {
    topicLabel: 'மாற்றுப் பயிர் & எதிர்கால பாதுகாப்பு',
    cropsLabel: {
      paddy: 'நெற்பயிர்',
      redGram: 'துவரை',
      groundnut: 'நிலக்கடலை',
      pearlMillet: 'கம்பு',
      jowar: 'சோளம்',
      ragi: 'கேழ்வரகு (ராகி)',
      horseGram: 'கொள்ளு',
      cowpea: 'தட்டைப்பயறு',
      clusterBean: 'கொத்தவரை',
      cotton: 'பருத்தி',
      greenGram: 'பாசிப்பயறு / பயறு வகைகள்',
    },
    irrigationOptions: [
      'மானாவாரி (மழை மட்டும்)',
      'ஆழ்துளை கிணறு / போர்வெல்',
      'கால்வாய் பாசனம்',
      'குளம் / ஏரி பாசனம்',
      'குறைந்த நீர்ப்பாசனம்',
      'தெரியாது',
    ],
    soilOptions: [
      'செம்மண்',
      'கரிசல் மண்',
      'மணல் / வண்டல் மண்',
      'தெரியாது',
    ],
    acresOptions: [
      '1 ஏக்கருக்குள்',
      '1–3 ஏக்கர்',
      '3–5 ஏக்கர்',
      '5 ஏக்கருக்கு மேல்',
      'தெரியாது',
    ],
    seasonOptions: [
      'காரீஃப் / தென்மேற்கு பருவம் (ஜூன்–செப்)',
      'ரபி / பின்பருவம் (அக்–பிப்)',
      'கோடை (மார்ச்–மே)',
      'தெரியாது',
    ],
    waterloggingOptions: [
      'வயலில் பல நாட்கள் தண்ணீர் தேங்கியது',
      'வயல் வழியே வெள்ள நீர் பாய்ந்தது',
      'கனமழை மற்றும் காற்றால் பயிர் சாய்ந்தது',
      'மற்றவை / தெரியாது',
    ],
    pestAndDrainageOptions: [
      'பூச்சி/நோய் பயிரை அழித்தது, மழை பெய்தால் தண்ணீரும் தேங்கும்',
      'பூச்சி/நோய் மட்டுமே பாதித்தது, வயலில் தண்ணீர் விரைவாக வடியும்',
      'பூச்சி பாதிப்புடன் வெள்ள நீர் பாயும் அபாயமும் உள்ளது',
      'மற்றவை / தெரியாது',
    ],
    completionOptions: [
      'எதிர்கால பயிர் சேதம் வந்தால் என்ன செய்ய வேண்டும்?',
      'அரசு வேளாண் இணையதளங்கள்',
      'மற்றொரு கேள்வி கேட்கவும்',
    ],
    insuranceSecondaryNote:
      'அடுத்த பயிர் காப்பீடு குறிப்பு: விதைப்பு காலக்கெடுவுக்கு முன்பாக உங்கள் வேளாண் விரிவாக்க மையம் / வங்கியில் PMFBY காப்பீடு (pmfby.gov.in, உதவி எண் 14447) விவரங்களைச் சரிபார்க்கவும்.',
    askClarifyAnantapurScreen:
      'வணக்கம் விவசாயி! அரசு நிவாரணம் பற்றி அல்லாமல், அடுத்த பருவத்திற்கான பாதுகாப்பான மாற்றுப் பயிர் திட்டமிடல் குறித்து உதவுகிறேன்.\n\nஏப்ரல் 2022 நிர்வாக மாற்றத்தில் ஸ்ரீ சத்ய சாய் மாவட்டம் பிரிக்கப்பட்டதால், உங்கள் வயல் தற்போதைய அனந்தபூர் மாவட்டமா, ஸ்ரீ சத்ய சாய் (எ.கா. தர்மாவரம்) பகுதியா, அல்லது உங்கள் வட்டத்தின் பெயரைக் கூறுவீர்களா?',
    askClarifyAnantapurVoice:
      'வணக்கம்! நீங்கள் பாதுகாப்பான அடுத்த பயிரைத் திட்டமிட விரும்புகிறீர்கள் என்பது புரிந்தது. தற்போதைய அனந்தபூர் மாவட்டமா அல்லது தர்மாவரம் போன்ற வட்டமா என கூற முடியுமா?',
    lossCauseIntro: {
      rain: (cropWord) => `வணக்கம் விவசாயி! கனமழையால் உங்கள் ${cropWord} சேதமடைந்தது கேட்க மிகவும் வருத்தமாக உள்ளது.`,
      pest: (cropWord) => `வணக்கம் விவசாயி! பூச்சி / நோய்த் தாக்குதலால் உங்கள் ${cropWord} சேதமடைந்தது கேட்க வருத்தமாக உள்ளது.`,
      drought: (cropWord) => `வணக்கம் விவசாயி! வறட்சி / ஈரப்பதக் குறைவால் உங்கள் ${cropWord} பாதிக்கப்பட்டது கேட்க வருத்தமாக உள்ளது.`,
      unknown: (cropWord) => `வணக்கம் விவசாயி! உங்கள் ${cropWord} சேதமடைந்தது கேட்க வருத்தமாக உள்ளது.`,
    },
    finalIntro: {
      rain: 'கனமழையால் பயிர் இழந்தது மிகவும் வருத்தமானது. இழப்பீடு குறித்து மீண்டும் கேட்காமல், உங்கள் நிலத்தின் விவரங்களுக்கு ஏற்ப அடுத்த பருவப் பாதுகாப்புத் திட்டம் கீழே கொடுக்கப்பட்டுள்ளது:',
      pest: 'பூச்சித் தாக்குதலால் பயிர் இழந்தது மிகவும் வருத்தமானது. இழப்பீடு குறித்து மீண்டும் கேட்காமல், பூச்சிச் சுழற்சியைத் தடுத்து உங்கள் வயலுக்கு ஏற்ப அடுத்த பயிரைத் திட்டமிடும் வழிகாட்டி கீழே உள்ளது:',
      drought: 'வறட்சியால் பயிர் இழந்தது வருத்தமானது. உங்கள் நிலத்திற்கு ஏற்ப தாக்குப்பிடிக்கும் அடுத்த பருவத் திட்டம் கீழே உள்ளது:',
      unknown: 'இழப்பீடு குறித்து மீண்டும் கேட்காமல், உங்கள் நிலத்தின் விவரங்களுக்கு ஏற்ப அடுத்த பருவப் பாதுகாப்புத் திட்டம் கீழே கொடுக்கப்பட்டுள்ளது:',
    },
    step1FirstScreen: ({ locText, previousWasPaddy, priorLossCause = 'unknown' }) => {
      const cropWord = previousWasPaddy ? 'நெற்பயிர்' : 'முந்தைய பயிர்';
      const introFn = LOCALE_PACK.ta.lossCauseIntro[priorLossCause] || LOCALE_PACK.ta.lossCauseIntro.unknown;
      return `${introFn(cropWord)} அரசு இழப்பீடு குறித்து மீண்டும் கேட்காமல், அடுத்த பருவத்தில் நஷ்டத்தைக் குறைக்கும் பாதுகாப்பான திட்டத்தைப் பார்ப்போம்.${
        locText ? `\n\nகுறிக்கப்பட்ட இடம்: ${locText}. ` : '\n\n'
      }ஒரே வட்டத்திற்குள்ளேயே வயலுக்கு வயல் மண் வகை, வடிகால் மற்றும் நீர் வசதி மாறுபடும் என்பதால் ஊர் பெயரை மட்டும் வைத்து பயிர் பரிந்துரை செய்யக் கூடாது.\n\nமுதலில் ஒரு தகவல் கூறுங்கள்: உங்கள் நிலத்தில் நீர்ப்பாசன வசதி எப்படி உள்ளது?`;
    },
    step1FirstVoice: ({ locText }) =>
      `பயிர் சேதத்திற்கு வருந்துகிறேன். இழப்பீடு பற்றி அல்லாமல் உங்கள் நிலச் சூழலைத் தெரிந்து கொண்டு அடுத்த பயிரைத் திட்டமிடுவோம்${
        locText ? ` (${locText})` : ''
      }. முதலில் உங்கள் வயல் மானாவாரியா, போர்வெல், கால்வாய் அல்லது குறைந்த பாசனமா எனக் கூறுங்கள்?`,
    askLocationPrompt:
      'உங்கள் மாவட்டத்தின் அல்லது வட்டத்தின் பெயரைத் தெளிவாகக் கூறுங்கள்.',
    askSoilPrompt: (irrLabel) =>
      `சரி (${irrLabel}). உங்கள் வயலின் மண் வகை என்ன? செம்மண், கரிசல் மண், மணல் சார்ந்த மண், அல்லது சரியாகத் தெரியவில்லையா?`,
    askAcresPrompt: (soilLabel) =>
      `${soilLabel === 'unknown' ? 'மண் வகை தெரியாவிட்டாலும் பரவாயில்லை — இந்த நிச்சயமற்ற நிலையைத் தெளிவாகக் குறிப்பிட்டு மண் பரிசோதனை வழிகாட்டலைத் தருவேன்.' : `குறிக்கப்பட்டது (${soilLabel}).`} உங்கள் நிலம் சுமார் எத்தனை ஏக்கர்?`,
    askSeasonPrompt: (acresLabel) =>
      `சரி (${acresLabel}). அடுத்த பயிரை எந்த பருவம் அல்லது மாதத்தில் விதைக்கத் திட்டமிடுகிறீர்கள்?`,
    askWaterloggingPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'விதைப்புப் பருவம் இன்னும் முடிவு செய்யப்படவில்லை எனக் குறிக்கப்பட்டது.' : `நல்லது (${seasonLabel}).`} கடந்த மழையில் வயலில் முக்கியமாக என்ன பாதிப்பு ஏற்பட்டது?`,
    askPestAndDrainagePrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'விதைப்புப் பருவம் இன்னும் முடிவு செய்யப்படவில்லை எனக் குறிக்கப்பட்டது.' : `நல்லது (${seasonLabel}).`} கடந்த பயிரில் பூச்சித் தாக்குதல் ஏற்பட்டதாகக் கூறினீர்கள் — வயலில் மழை பெய்தால் தண்ணீர் தேங்குமா அல்லது எளிதில் வடியுமா?`,
    askFieldDrainageNeutralPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'விதைப்புப் பருவம் இன்னும் முடிவு செய்யப்படவில்லை.' : `நல்லது (${seasonLabel}).`} கனமழை வந்தால் உங்கள் வயலில் தண்ணீர் எவ்வாறு வடிகிறது?`,
    pestPrecautionsBlock:
      `• பூச்சி சுழற்சி & வெள்ள முன்னெச்சரிக்கை:\n` +
      `  – ஒரே குடும்பப் பயிரை தொடர்ந்து போடாமல் பயிர் சுழற்சி செய்வது பூச்சித் தாக்குதலைக் குறைக்கும்.\n` +
      `  – விதைப்பதற்கு முன் வரப்புகளையும் பயிர் எச்சங்களையும் சுத்தம் செய்து, உள்ளூர் வேளாண் அலுவலரிடம் பொருத்தமான இரகத்தை உறுதிப்படுத்தவும்.\n`,
    futureLossChecklistScreen: (hasLoc) =>
      `எதிர்காலப் பயிர் சேதமடைந்தால் உடனடியாக செய்ய வேண்டியவை${hasLoc ? ` (${hasLoc})` : ''}:\n\n1. தேதியுடன் புகைப்படம்/வீடியோ: வயலைச் சுத்தம் செய்வதற்கு முன்பு சேதமடைந்த பகுதிகளை தெளிவாகப் படம் பிடியுங்கள்.\n2. விவரங்களைக் குறிக்கவும்: மழை தேதி, பயிர் நிலை, பாதிப்பு வகை (தண்ணீர் தேங்குதல், வெள்ளத்தில் அடித்துச் செல்லுதல், பயிர் சாய்தல்) மற்றும் தோராயமான ஏக்கர் அளவை எழுதி வையுங்கள்.\n3. உடனடி தகவல்: அருகிலுள்ள வேளாண் விரிவாக்க மையம் / வேளாண் அலுவலரிடம் விரைவில் தெரிவித்து பயிர் சாகுபடி பதிவைச் சரிபார்க்கவும்.\n4. பயிர் காப்பீடு இருந்தால் மட்டும் (நிபந்தனை): செயலில் உள்ள காப்பீட்டுத் திட்டம் (PMFBY) இருந்தால் காலக்கெடுவுக்குள் வங்கி / காப்பீட்டு நிறுவனம் அல்லது pmfby.gov.in (உதவி எண் 14447 — உங்கள் பாலிசி விதிகளைச் சரிபார்க்கவும்) மூலம் தெரிவிக்கவும்.\n5. ரசீதுகளைப் பாதுகாக்கவும். குறிப்பு: இழப்பீடு அல்லது காப்பீட்டுத் தொகை அரசு விதிகள் மற்றும் கள ஆய்வைச் சார்ந்தது; முன்கூட்டியே உறுதி அளிக்க இயலாது.`,
    futureLossChecklistVoice:
      'எதிர்காலத்தில் பயிர் சேதமானால் உடனே தேதியுடன் புகைப்படம் எடுத்து, வேளாண் அலுவலரிடம் தெரிவியுங்கள். காப்பீடு இருந்தால் மட்டும் பாலிசி காலக்கெடுவுக்குள் 14447 அல்லது வங்கி மூலம் புகார் பதிவு செய்யுங்கள்.',
    officialLinksScreen:
      'அதிகாரப்பூர்வ வேளாண் பல்கலைக்கழகம் (TNAU / ANGRAU), ICAR-CRIDA மற்றும் மாநில வேளாண்மைத் துறை இணையதளங்கள் கீழே கொடுக்கப்பட்டுள்ளன. நடப்பு பருவத் தகவல்களுக்கு உங்கள் வேளாண் அலுவலரிடம் உறுதிப்படுத்தவும்.',
    officialLinksVoice:
      'அதிகாரப்பூர்வ வேளாண் இணையதளங்கள் திரையில் காட்டப்பட்டுள்ளன. நடப்பு பருவ ஆலோசனைக்கு உங்கள் வேளாண் விரிவாக்க மையத்தை அணுகவும்.',
    askAnotherPrompt:
      'சரி விவசாயி, மண் பரிசோதனை, விதைகள், வடிகால் அல்லது காப்பீடு குறித்த வேறு எந்தக் கேள்வியையும் பேசி அல்லது தட்டச்சு செய்து கேட்கலாம்.',
    icarLinkTitle: 'ICAR-CRIDA மாவட்ட வேளாண் அவசரகால திட்டங்கள் (icar-crida.res.in)',
    icarLinkDesc: 'மழை மாறுபாடு மற்றும் வறட்சி/அதிகமழை வரலாற்று வழிகாட்டுதல்.',
    notProvidedLabel: 'தெரியாது / உறுதி செய்யப்படவில்லை',
    fieldLabels: {
      location: 'இடம்',
      irrigation: 'நீர்ப்பாசனம்',
      soil: 'மண் வகை',
      acres: 'நில அளவு',
      season: 'விதைப்புப் பருவம்',
      waterlogging: 'மழை சேத நிலை',
      pestHistory: 'பூச்சி & வடிகால் நிலை',
    },
  },
  kn: {
    topicLabel: 'ಪರ್ಯಾಯ ಬೆಳೆ & ಮುಂದಿನ ಸುರಕ್ಷತೆ',
    cropsLabel: {
      paddy: 'ಭತ್ತ',
      redGram: 'ತೊಗರಿ',
      groundnut: 'ಶೇಂಗಾ (ನೆಲಗಡಲೆ)',
      pearlMillet: 'ಸಜ್ಜೆ',
      jowar: 'ಜೋಳ',
      ragi: 'ರಾಗಿ',
      horseGram: 'ಹುರುಳಿ',
      cowpea: 'ಅಲಸಂದೆ',
      clusterBean: 'ಗೋರಿಕಾಯಿ (ಚವಳಿಕಾಯಿ)',
      cotton: 'ಹತ್ತಿ',
      greenGram: 'ಹೆಸರು / ದ್ವಿದಳ ಧಾನ್ಯ',
    },
    irrigationOptions: [
      'ಮಳೆ ಆಧಾರಿತ ಮಾತ್ರ',
      'ಬೋರ್‌ವೆಲ್ ಇದೆ',
      'ಕಾಲುವೆ ನೀರು',
      'ಕೆರೆ ನೀರು',
      'ಸೀಮಿತ ನೀರಾವರಿ',
      'ಗೊತ್ತಿಲ್ಲ',
    ],
    soilOptions: [
      'ಕೆಂಪು ಮಣ್ಣು',
      'ಕಪ್ಪು ಮಣ್ಣು',
      'ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣು',
      'ಗೊತ್ತಿಲ್ಲ',
    ],
    acresOptions: [
      '1 ಎಕರೆ ಒಳಗೆ',
      '1–3 ಎಕರೆ',
      '3–5 ಎಕರೆ',
      '5 ಎಕರೆಗಿಂತ ಹೆಚ್ಚು',
      'ಗೊತ್ತಿಲ್ಲ',
    ],
    seasonOptions: [
      'ಖಾರಿಫ್ / ಮುಂಗಾರು (ಜೂನ್–ಸೆಪ್ಟೆಂಬರ್)',
      'ರಬಿ / ಹಿಂಗಾರು (ಅಕ್ಟೋಬರ್–ಫೆಬ್ರವರಿ)',
      'ಬೇಸಿಗೆ (ಮಾರ್ಚ್–ಮೇ)',
      'ಗೊತ್ತಿಲ್ಲ',
    ],
    waterloggingOptions: [
      'ಹೊಲದಲ್ಲಿ ಹಲವು ದಿನ ನೀರು ನಿಂತಿತ್ತು',
      'ಹೊಲದ ಮೇಲೆ ನೀರು ಹರಿದು ಕೊಚ್ಚಿಹೋಯಿತು',
      'ಭಾರಿ ಮಳೆ ಮತ್ತು ಗಾಳಿಗೆ ಬೆಳೆ ಬಿದ್ದಿತು',
      'ಇತರೆ / ಗೊತ್ತಿಲ್ಲ',
    ],
    pestAndDrainageOptions: [
      'ಕೀಟ/ರೋಗ ಬೆಳೆಯನ್ನು ಹಾಳುಮಾಡಿತು ಮತ್ತು ಮಳೆ ಬಂದಾಗ ನೀರು ನಿಲ್ಲುತ್ತದೆ',
      'ಕೀಟ/ರೋಗ ಮಾತ್ರ ಬಾಧಿಸಿತು, ಹೊಲದಿಂದ ನೀರು ಬೇಗನೆ ಬಸಿದುಹೋಗುತ್ತದೆ',
      'ಕೀಟದ ಜೊತೆಗೆ ಪ್ರವಾಹ/ನೀರು ಹರಿಯುವ ಅಪಾಯವೂ ಇದೆ',
      'ಇತರೆ / ಗೊತ್ತಿಲ್ಲ',
    ],
    completionOptions: [
      'ಮುಂದೆ ಬೆಳೆ ಹಾನಿಯಾದರೆ ಏನು ಮಾಡಬೇಕು (ಚೆಕ್‌ಲಿಸ್ಟ್)',
      'ಅಧಿಕೃತ ಕೃಷಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು',
      'ಮತ್ತೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ',
    ],
    insuranceSecondaryNote:
      'ಮುಂದಿನ ಬೆಳೆ ವಿಮೆ ಸಲಹೆ: ಬಿತ್ತನೆ ಗಡುವಿಗೆ ಮುನ್ನ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ PMFBY ನೋಂದಣಿ (pmfby.gov.in, ಸಹಾಯವಾಣಿ 14447) ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    askClarifyAnantapurScreen:
      'ನಮಸ್ಕಾರ ರೈತರೇ. ನೀವು ಪರಿಹಾರದ ಬಗ್ಗೆ ಅಲ್ಲದೆ, ಮುಂದಿನ ಬೆಳೆ ಮತ್ತು ನಷ್ಟ ತಡೆಗಟ್ಟುವ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದ್ದೀರಿ ಎಂದು ತಿಳಿಯಿತು.\n\nಏಪ್ರಿಲ್ 2022 ರಲ್ಲಿ ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ ಜಿಲ್ಲೆ ರಚನೆಯಾದ ಕಾರಣ, ನಿಮ್ಮ ಜಮೀನು ಪ್ರಸ್ತುತ ಅನಂತಪುರ ಜಿಲ್ಲೆಯಲ್ಲಿದೆಯೇ, ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ ಜಿಲ್ಲೆ (ಉದಾ: ಧರ್ಮಾವರಂ) ಕಡೆಯೇ, ಅಥವಾ ನಿಮ್ಮ ತಾಲ್ಲೂಕಿನ ಹೆಸರನ್ನು ತಿಳಿಸುತ್ತೀರಾ?',
    askClarifyAnantapurVoice:
      'ನಮಸ್ಕಾರ ರೈತರೇ. ಮುಂದಿನ ಸುರಕ್ಷಿತ ಬೆಳೆ ಆಯ್ಕೆಗೆ, ಪ್ರಸ್ತುತ ಅನಂತಪುರ ಜಿಲ್ಲೆಯೇ ಅಥವಾ ಧರ್ಮಾವರಂ ತರಹದ ತಾಲ್ಲೂಕೇ ಎಂದು ದಯವಿಟ್ಟು ತಿಳಿಸಿ.',
    lossCauseIntro: {
      rain: (cropWord) => `ನಮಸ್ಕಾರ ರೈತರೇ! ಭಾರಿ ಮಳೆಯಿಂದ ನಿಮ್ಮ ${cropWord} ಹಾನಿಯಾದದ್ದು ಕೇಳಿ ಬೇಸರವಾಯಿತು.`,
      pest: (cropWord) => `ನಮಸ್ಕಾರ ರೈತರೇ! ಕೀಟ/ಹುಳ ಬಾಧೆಯಿಂದ ನಿಮ್ಮ ${cropWord} ಹಾನಿಯಾದದ್ದು ಕೇಳಿ ಬೇಸರವಾಯಿತು.`,
      drought: (cropWord) => `ನಮಸ್ಕಾರ ರೈತರೇ! ಬರಗಾಲ ಅಥವಾ ತೇವಾಂಶ ಕೊರತೆಯಿಂದ ನಿಮ್ಮ ${cropWord} ಹಾನಿಯಾದದ್ದು ಬೇಸರವಾಯಿತು.`,
      unknown: (cropWord) => `ನಮಸ್ಕಾರ ರೈತರೇ! ನಿಮ್ಮ ${cropWord} ಹಾನಿಯಾದದ್ದು ಕೇಳಿ ಬೇಸರವಾಯಿತು.`,
    },
    finalIntro: {
      rain: 'ಭಾರಿ ಮಳೆಯಿಂದ ಬೆಳೆ ಹಾನಿಯಾದದ್ದು ತುಂಬಾ ನೋವಿನ ಸಂಗತಿ. ಪರಿಹಾರದ ಪ್ರಶ್ನೆಗಳನ್ನು ಮತ್ತೆ ಕೇಳದೆ, ನಿಮ್ಮ ಹೊಲದ ಮಾಹಿತಿ ಆಧರಿಸಿ ಮುಂದಿನ ಬೆಳೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಯೋಜನೆಯನ್ನು ಇಲ್ಲಿ ನೀಡಿದ್ದೇವೆ:',
      pest: 'ಕೀಟ ಬಾಧೆಯಿಂದ ಬೆಳೆ ನಷ್ಟವಾದದ್ದು ನೋವಿನ ಸಂಗತಿ. ಪರಿಹಾರದ ಪ್ರಶ್ನೆಗಳನ್ನು ಮತ್ತೆ ಕೇಳದೆ, ಕೀಟ ಚಕ್ರವನ್ನು ತಡೆಯುವ ಮತ್ತು ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ಹೊಂದಿಕೊಳ್ಳುವ ಮುಂದಿನ ಬೆಳೆ ಯೋಜನೆಯನ್ನು ಇಲ್ಲಿ ನೀಡಿದ್ದೇವೆ:',
      drought: 'ಬರಗಾಲದಿಂದ ಬೆಳೆ ಹಾನಿಯಾದದ್ದು ನೋವಿನ ಸಂಗತಿ. ನಿಮ್ಮ ಹೊಲದ ಪರಿಸ್ಥಿತಿಗೆ ತಕ್ಕ ಮುಂದಿನ ಬೆಳೆ ಯೋಜನೆಯನ್ನು ಇಲ್ಲಿ ನೀಡಿದ್ದೇವೆ:',
      unknown: 'ಪರಿಹಾರದ ಪ್ರಶ್ನೆಗಳನ್ನು ಮತ್ತೆ ಕೇಳದೆ, ನಿಮ್ಮ ಹೊಲದ ಮಾಹಿತಿ ಆಧರಿಸಿ ಮುಂದಿನ ಬೆಳೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಯೋಜನೆಯನ್ನು ಇಲ್ಲಿ ನೀಡಿದ್ದೇವೆ:',
    },
    step1FirstScreen: ({ locText, previousWasPaddy, priorLossCause = 'unknown' }) => {
      const cropWord = previousWasPaddy ? 'ಭತ್ತದ ಬೆಳೆ' : 'ಹಿಂದಿನ ಬೆಳೆ';
      const introFn = LOCALE_PACK.kn.lossCauseIntro[priorLossCause] || LOCALE_PACK.kn.lossCauseIntro.unknown;
      return `${introFn(cropWord)} ಪರಿಹಾರದ ಪ್ರಶ್ನೆಗಳನ್ನು ಮತ್ತೆ ಕೇಳದೆ, ಮುಂದಿನ ಬೆಳೆಯಲ್ಲಿ ನಷ್ಟ ಕಡಿಮೆ ಮಾಡಲು ಸುರಕ್ಷಿತ ಯೋಜನೆಯನ್ನು ರೂಪಿಸೋಣ.${
        locText ? `\n\nತಿಳಿಸಿದ ಸ್ಥಳ: ${locText}. ` : '\n\n'
      }ಒಂದೇ ತಾಲ್ಲೂಕಿನಲ್ಲೂ ಹೊಲದಿಂದ ಹೊಲಕ್ಕೆ ಮಣ್ಣು, ನೀರು ಬಸಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆ ಮತ್ತು ನೀರಾವರಿ ಸೌಲಭ್ಯ ಭಿನ್ನವಾಗಿರುವುದರಿಂದ, ಕೇವಲ ಊರಿನ ಹೆಸರಿನ ಆಧಾರದ ಮೇಲೆ ಬೆಳೆ ಸೂಚಿಸುವುದು ಸರಿಯಲ್ಲ.\n\nಮೊದಲು ಒಂದು ವಿಷಯ ತಿಳಿಸಿ: ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ನೀರಾವರಿ ಸೌಲಭ್ಯ ಹೇಗಿದೆ?`;
    },
    step1FirstVoice: ({ locText }) =>
      `ಬೆಳೆ ಹಾನಿಗೆ ವಿಷಾದವಿದೆ. ಪರಿಹಾರದ ಪ್ರಶ್ನೆಗಳಿಲ್ಲದೆ ನಿಮ್ಮ ಹೊಲದ ಸ್ಥಿತಿ ತಿಳಿದು ಮುಂದಿನ ಬೆಳೆ ಯೋಜನೆ ಮಾಡೋಣ${
        locText ? ` (${locText})` : ''
      }. ಮೊದಲು ನಿಮ್ಮ ಹೊಲ ಮಳೆ ಆಧಾರಿತವೇ, ಬೋರ್‌ವೆಲ್, ಕಾಲುವೆ ಅಥವಾ ಸೀಮಿತ ನೀರಾವರಿಯೇ ತಿಳಿಸಿ?`,
    askLocationPrompt:
      'ನಿಮ್ಮ ಜಿಲ್ಲೆ, ತಾಲ್ಲೂಕು ಅಥವಾ ಗ್ರಾಮದ ಹೆಸರನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ.',
    askSoilPrompt: (irrLabel) =>
      `ಸರಿ (${irrLabel}). ನಿಮ್ಮ ಹೊಲದ ಮಣ್ಣು ಯಾವ ರೀತಿಯದು? ಕೆಂಪು ಮಣ್ಣು, ಕಪ್ಪು ಮಣ್ಣು, ಮರಳು ಮಣ್ಣು, ಅಥವಾ ಖಚಿತವಾಗಿ ಗೊತ್ತಿಲ್ಲವೇ?`,
    askAcresPrompt: (soilLabel) =>
      `${soilLabel === 'unknown' ? 'ಮಣ್ಣಿನ ವಿಧ ಗೊತ್ತಿಲ್ಲದಿದ್ದರೂ ಪರವಾಗಿಲ್ಲ — ಈ ಅನಿಶ್ಚಿತತೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ ಸ್ಥಳೀಯ ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತೇನೆ.' : `ದಾಖಲಿಸಲಾಗಿದೆ (${soilLabel}).`} ನಿಮ್ಮ ಜಮೀನು ಎಷ್ಟು ಎಕರೆ ಇದೆ?`,
    askSeasonPrompt: (acresLabel) =>
      `ಸರಿ (${acresLabel}). ಮುಂದಿನ ಬೆಳೆಯನ್ನು ಯಾವ ಋತು ಅಥವಾ ತಿಂಗಳಲ್ಲಿ ಬಿತ್ತನೆ ಮಾಡುತ್ತೀರಿ?`,
    askWaterloggingPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'ಬಿತ್ತನೆ ಋತು ಇನ್ನೂ ನಿರ್ಧಾರವಾಗಿಲ್ಲ ಎಂದು ದಾಖಲಿಸಲಾಗಿದೆ.' : `ಸರಿ (${seasonLabel}).`} ಹಿಂದಿನ ಮಳೆಯಲ್ಲಿ ಮುಖ್ಯವಾಗಿ ಯಾವ ತೊಂದರೆ ಉಂಟಾಯಿತು?`,
    askPestAndDrainagePrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'ಬಿತ್ತನೆ ಋತು ಇನ್ನೂ ನಿರ್ಧಾರವಾಗಿಲ್ಲ ಎಂದು ದಾಖಲಿಸಲಾಗಿದೆ.' : `ಸರಿ (${seasonLabel}).`} ಕೀಟ ಬಾಧೆಯಿಂದ ನಷ್ಟವಾಗಿದೆ ಎಂದಿದ್ದೀರಿ — ಮಳೆ ಬಂದಾಗ ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲುತ್ತದೆಯೇ ಅಥವಾ ಬೇಗ ಹರಿದುಹೋಗುತ್ತದೆಯೇ?`,
    askFieldDrainageNeutralPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'ಬಿತ್ತನೆ ಋತು ಇನ್ನೂ ನಿರ್ಧಾರವಾಗಿಲ್ಲ.' : `ಸರಿ (${seasonLabel}).`} ಭಾರಿ ಮಳೆ ಬಂದಾಗ ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ನೀರು ಹೇಗೆ ಹರಿದುಹೋಗುತ್ತದೆ?`,
    pestPrecautionsBlock:
      `• ಕೀಟ ಚಕ್ರ ತಡೆ & ಪ್ರವಾಹ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು:\n` +
      `  – ಒಂದೇ ಕುಟುಂಬದ ಬೆಳೆಯನ್ನು ಪುನಃ ಹಾಕದೆ ಬೆಳೆ ಬದಲಾವಣೆ ಮಾಡುವುದರಿಂದ ಕೀಟಗಳ ಸಂತತಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ.\n` +
      `  – ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಬದುಗಳು ಮತ್ತು ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ, ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಿಂದ ಸ್ಥಳೀಯ ತಳಿಗಳ ಸಲಹೆ ಪಡೆಯಿರಿ.\n`,
    futureLossChecklistScreen: (hasLoc) =>
      `ಮುಂದೆ ಬೆಳೆ ಹಾನಿಯಾದರೆ ತಕ್ಷಣ ಮಾಡಬೇಕಾದ ಕ್ರಮಗಳು${hasLoc ? ` (${hasLoc})` : ''}:\n\n1. ದಿನಾಂಕ ಸಹಿತ ಫೋಟೋ/ವಿಡಿಯೋ ತೆಗೆಯಿರಿ: ಹೊಲ ಸ್ವಚ್ಛಗೊಳಿಸುವ ಮೊದಲೇ ಹಾನಿಯಾದ ಭಾಗಗಳನ್ನು ದಾಖಲಿಸಿ.\n2. ವಿವರ ಬರೆದಿಡಿ: ಮಳೆ ದಿನಾಂಕ, ಬೆಳೆ ಹಂತ, ಹಾನಿ ವಿಧ (ನೀರು ನಿಲ್ಲುವುದು, ಕೊಚ್ಚಿಹೋಗುವುದು, ಗಾಳಿಗೆ ಬೀಳುವುದು) ಮತ್ತು ಅಂದಾಜು ಎಕರೆ ಪ್ರಮಾಣ ಗುರುತಿಸಿ.\n3. ತಕ್ಷಣ ಸ್ಥಳೀಯ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) / ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ವರದಿ ನೀಡಿ ಹಾಗೂ ಬೆಳೆ ಸಮೀಕ್ಷೆ ದಾಖಲೆ ಸಿದ್ಧವಾಗಿಡಿ.\n4. ವಿಮೆ ಇದ್ದರೆ ಮಾತ್ರ (ಷರತ್ತು): ಸಕ್ರಿಯ ಬೆಳೆ ವಿಮೆ (PMFBY) ಇದ್ದಲ್ಲಿ ನಿಯಮಿತ ಗಡುವಿನೊಳಗೆ ಬ್ಯಾಂಕ್ ಅಥವಾ pmfby.gov.in (ಸಹಾಯವಾಣಿ 14447 — ಪ್ರಸ್ತುತ ಪಾಲಿಸಿ ನಿಯಮ ಪರಿಶೀಲಿಸಿ) ಮೂಲಕ ತಿಳಿಸಿ.\n5. ಸ್ವೀಕೃತಿ ರಸೀದಿ ಉಳಿಸಿಕೊಳ್ಳಿ. ಸೂಚನೆ: ಪರಿಹಾರ ಅಥವಾ ವಿಮೆ ಮೊತ್ತಕ್ಕೆ ಪೂರ್ವಭಾವಿ ಖಾತರಿ ಇರುವುದಿಲ್ಲ.`,
    futureLossChecklistVoice:
      'ಮುಂದೆ ಬೆಳೆ ಹಾನಿಯಾದರೆ ತಕ್ಷಣ ದಿನಾಂಕ ಸಹಿತ ಫೋಟೋ ತೆಗೆದು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಗೆ ವರದಿ ಮಾಡಿ. ವಿಮೆ ಇದ್ದರೆ ಮಾತ್ರ ಗಡುವಿನೊಳಗೆ 14447 ಅಥವಾ ಬ್ಯಾಂಕ್ ಮೂಲಕ ತಿಳಿಸಿ.',
    officialLinksScreen:
      'ಅಧಿಕೃತ ಕೃಷಿ ವಿಶ್ವವಿದ್ಯಾಲಯ, ICAR-CRIDA ಮತ್ತು ರಾಜ್ಯ ಕೃಷಿ ಇಲಾಖೆಯ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಕೆಳಗೆ ನೀಡಲಾಗಿದೆ. ಪ್ರಸ್ತುತ ಹಂಗಾಮಿನ ಸಲಹೆಗಾಗಿ ನಿಮ್ಮ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
    officialLinksVoice:
      'ಅಧಿಕೃತ ಕೃಷಿ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ನೀಡಲಾಗಿದೆ. ಪ್ರಸ್ತುತ ಹಂಗಾಮಿನ ಸಲಹೆಗಾಗಿ ನಿಮ್ಮ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    askAnotherPrompt:
      'ಸರಿ ರೈತರೇ, ಮಣ್ಣು ಪರೀಕ್ಷೆ, ಬೀಜ, ಬಸಿಗಾಲುವೆ ಅಥವಾ ವಿಮೆಯ ಬಗ್ಗೆ ಮತ್ತೊಂದು ಪ್ರಶ್ನೆಯನ್ನು ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಕೇಳಬಹುದು.',
    icarLinkTitle: 'ICAR-CRIDA ಕೃಷಿ ಆಕಸ್ಮಿಕ ಯೋಜನೆಗಳು (icar-crida.res.in)',
    icarLinkDesc: 'ಹವಾಮಾನ ವೈಪರೀತ್ಯ ಮತ್ತು ಬರ/ಅತಿವೃಷ್ಟಿ ಕುರಿತ ಐತಿಹಾಸಿಕ ಮಾರ್ಗದರ್ಶಿ.',
    notProvidedLabel: 'ಗೊತ್ತಿಲ್ಲ / ದೃಢೀಕರಿಸಿಲ್ಲ',
    fieldLabels: {
      location: 'ಸ್ಥಳ',
      irrigation: 'ನೀರಾವರಿ',
      soil: 'ಮಣ್ಣಿನ ವಿಧ',
      acres: 'ಜಮೀನು ವಿಸ್ತೀರ್ಣ',
      season: 'ಬಿತ್ತನೆ ಋತು',
      waterlogging: 'ಮಳೆ ಹಾನಿ ಸ್ಥಿತಿ',
      pestHistory: 'ಕೀಟ ಮತ್ತು ಬಸಿಗಾಲುವೆ ಸ್ಥಿತಿ',
    },
  },
  ml: {
    topicLabel: 'ബദൽ വിള & ഭാവി മുൻകരുതൽ',
    cropsLabel: {
      paddy: 'നെൽകൃഷി',
      redGram: 'തുവര',
      groundnut: 'നിലക്കടല',
      pearlMillet: 'കമ്പം',
      jowar: 'ചോളം',
      ragi: 'റാഗി',
      horseGram: 'മുതിര',
      cowpea: 'വൻപയർ',
      clusterBean: 'കൊത്തമര',
      cotton: 'പരുത്തി',
      greenGram: 'ചെറുപയർ / പയറുവർഗ്ഗങ്ങൾ',
    },
    irrigationOptions: [
      'മഴയെ ആശ്രയിച്ച് മാത്രം',
      'കുഴൽക്കിണർ / കിണർ',
      'കനാൽ വെള്ളം',
      'കുളം / ജലാശയം',
      'പരിമിത ജലസേചനം',
      'അറിയില്ല',
    ],
    soilOptions: [
      'ചെമ്മണ്ണ്',
      'കരിമണ്ണ്',
      'മണൽ / എക്കൽ മണ്ണ്',
      'അറിയില്ല',
    ],
    acresOptions: [
      '1 ഏക്കറിൽ താഴെ',
      '1–3 ഏക്കർ',
      '3–5 ഏക്കർ',
      '5 ഏക്കറിൽ കൂടുതൽ',
      'അറിയില്ല',
    ],
    seasonOptions: [
      'ഖാരിഫ് / മഴക്കാലം (ജൂൺ–സെപ്റ്റംബർ)',
      'റാബി / മഞ്ഞുകാലം (ഒക്ടോബർ–ഫെബ്രുവരി)',
      'വേനൽക്കാലം (മാർച്ച്–മെയ്)',
      'അറിയില്ല',
    ],
    waterloggingOptions: [
      'പാടത്ത് ദിവസങ്ങളോളം വെള്ളം കെട്ടിനിന്നു',
      'കൃഷിയിടത്തിലൂടെ വെള്ളം ഒലിച്ചുപോയി',
      'ശക്തമായ മഴയിലും കാറ്റിലും വിള ചാഞ്ഞുവീണു',
      'മറ്റു കാരണം / അറിയില്ല',
    ],
    pestAndDrainageOptions: [
      'കീടബാധ വിള നശിപ്പിച്ചു, മഴ പെയ്താൽ വെള്ളവും കെട്ടിനിൽക്കും',
      'കീടബാധ മാത്രമായിരുന്നു, പാടത്തുനിന്ന് വെള്ളം വേഗം ഒഴുകിപ്പോകും',
      'കീടബാധയ്‌ക്കൊപ്പം വെള്ളപ്പൊക്ക സാധ്യതയുമുണ്ട്',
      'മറ്റു കാരണം / അറിയില്ല',
    ],
    completionOptions: [
      'ഭാവിയിൽ വിളനാശം ഉണ്ടായാൽ എന്ത് ചെയ്യണം?',
      'ഔദ്യോഗിക കൃഷി വെബ്‌സൈറ്റുകൾ',
      'മറ്റൊരു ചോദ്യം ചോദിക്കുക',
    ],
    insuranceSecondaryNote:
      'അടുത്ത വിള ഇൻഷുറൻസ് കുറിപ്പ്: വിതയ്ക്കൽ സമയപരിധിക്ക് മുമ്പ് കൃഷിഭവനിലോ ബാങ്കിലോ PMFBY ഇൻഷുറൻസ് (pmfby.gov.in, ഹെൽപ്പ്‌ലൈൻ 14447) പരിശോധിക്കുക.',
    askClarifyAnantapurScreen:
      'നമസ്കാരം കർഷകനേ! നഷ്ടപരിഹാര ചർച്ചയല്ലാതെ അടുത്ത വിളയും മുൻകരുതലും ആസൂത്രണം ചെയ്യാമെന്ന് മനസ്സിലായി.\n\nഏപ്രിൽ 2022 ലെ ജില്ലാ വിഭജനത്തിന് ശേഷം ശ്രീ സത്യസായി ജില്ല രൂപീകരിച്ചതിനാൽ, നിങ്ങളുടെ സ്ഥലം ഇപ്പോഴത്തെ അനന്തപുരം ജില്ലയിലാണോ, ശ്രീ സത്യസായി ഭാഗത്താണോ (ഉദാ. ധർമ്മവരം), അതോ കൃത്യമായ താലൂക്ക് ഏതാണെന്ന് പറയാമോ?',
    askClarifyAnantapurVoice:
      'നമസ്കാരം! അടുത്ത സുരക്ഷിത വിള ആസൂത്രണം ചെയ്യാൻ, നിങ്ങളുടെ കൃഷിയിടം ഇപ്പോഴത്തെ അനന്തപുരം ജില്ലയിലാണോ അതോ ധർമ്മവരം പോലെയുള്ള പ്രദേശത്താണോ എന്ന് പറയാമോ?',
    lossCauseIntro: {
      rain: (cropWord) => `നമസ്കാരം കർഷകനേ! കനത്ത മഴയിൽ നിങ്ങളുടെ ${cropWord} നശിച്ചതിൽ വിഷമമുണ്ട്.`,
      pest: (cropWord) => `നമസ്കാരം കർഷകനേ! കീടബാധയോ രോഗമോ മൂലം നിങ്ങളുടെ ${cropWord} നശിച്ചതിൽ വിഷമമുണ്ട്.`,
      drought: (cropWord) => `നമസ്കാരം കർഷകനേ! വരൾച്ചയോ ഈർപ്പക്കുറവോ മൂലം നിങ്ങളുടെ ${cropWord} നശിച്ചതിൽ വിഷമമുണ്ട്.`,
      unknown: (cropWord) => `നമസ്കാരം കർഷകനേ! നിങ്ങളുടെ ${cropWord} നശിച്ചതിൽ വിഷമമുണ്ട്.`,
    },
    finalIntro: {
      rain: 'കനത്ത മഴയിൽ വിള നശിച്ചത് വളരെ വിഷമകരമാണ്. നഷ്ടപരിഹാര ചോദ്യങ്ങൾ ആവർത്തിക്കാതെ, നിങ്ങളുടെ കൃഷിയിടത്തിലെ വിവരങ്ങൾ അനുസരിച്ച് അടുത്ത വിള ആസൂത്രണം താഴെ നൽകുന്നു:',
      pest: 'കീടബാധ മൂലം വിള നശിച്ചത് വളരെ വിഷമകരമാണ്. നഷ്ടപരിഹാര ചോദ്യങ്ങൾ ആവർത്തിക്കാതെ, കീടചക്രം മുറിക്കുന്നതിനും നിങ്ങളുടെ പാടത്തിന് അനുയോജ്യവുമായ അടുത്ത വിള ആസൂത്രണം താഴെ നൽകുന്നു:',
      drought: 'വരൾച്ച മൂലം വിള നശിച്ചത് വിഷമകരമാണ്. നിങ്ങളുടെ കൃഷിയിടത്തിലെ വിവരങ്ങൾ അനുസരിച്ച് അടുത്ത വിള ആസൂത്രണം താഴെ നൽകുന്നു:',
      unknown: 'നഷ്ടപരിഹാര ചോദ്യങ്ങൾ ആവർത്തിക്കാതെ, നിങ്ങളുടെ കൃഷിയിടത്തിലെ വിവരങ്ങൾ അനുസരിച്ച് അടുത്ത വിള ആസൂത്രണം താഴെ നൽകുന്നു:',
    },
    step1FirstScreen: ({ locText, previousWasPaddy, priorLossCause = 'unknown' }) => {
      const cropWord = previousWasPaddy ? 'നെൽകൃഷി' : 'മുൻ വിള';
      const introFn = LOCALE_PACK.ml.lossCauseIntro[priorLossCause] || LOCALE_PACK.ml.lossCauseIntro.unknown;
      return `${introFn(cropWord)} നഷ്ടപരിഹാര ചോദ്യങ്ങൾ ആവർത്തിക്കാതെ അടുത്ത കൃഷിയിൽ നഷ്ടസാധ്യത കുറയ്ക്കാനുള്ള വഴികൾ നോക്കാം.${
        locText ? `\n\nരേഖപ്പെടുത്തിയ സ്ഥലം: ${locText}. ` : '\n\n'
      }ഒരു താലൂക്കിൽ തന്നെ കൃഷിയിടങ്ങൾ തോറും മണ്ണ്, നീർവാർച്ച, ജലലഭ്യത എന്നിവ മാറുന്നതിനാൽ സ്ഥലത്തിന്റെ പേര് മാത്രം നോക്കി വിള നിർദ്ദേശിക്കാൻ കഴിയില്ല.\n\nആദ്യം ഒരു കാര്യം പറയൂ: കൃഷിയിടത്തിലെ ജലസേചന സൗകര്യം എങ്ങനെയാണ്?`;
    },
    step1FirstVoice: ({ locText }) =>
      `വിളനാശത്തിൽ വിഷമമുണ്ട്. നഷ്ടപരിഹാരമല്ലാതെ നിങ്ങളുടെ കൃഷിയിടത്തിലെ സാഹചര്യം അറിഞ്ഞ് അടുത്ത വിള ആസൂത്രണം ചെയ്യാം${
        locText ? ` (${locText})` : ''
      }. ആദ്യം കൃഷിയിടത്തിൽ മഴയെ മാത്രമാണോ, കുഴൽക്കിണർ, കനാൽ, അതോ പരിമിത ജലസേചനമാണോ ഉപയോഗിക്കുന്നത്?`,
    askLocationPrompt:
      'പ്രദേശത്തിനനുസരിച്ചുള്ള നിർദ്ദേശത്തിനായി ജില്ല, താലൂക്ക് അല്ലെങ്കിൽ ഗ്രാമത്തിന്റെ പേര് വ്യക്തമാക്കുക.',
    askSoilPrompt: (irrLabel) =>
      `ശരി (${irrLabel}). നിങ്ങളുടെ കൃഷിയിടത്തിലെ മണ്ണ് ഏത് തരമാണ്? ചെമ്മണ്ണ്, കരിമണ്ണ്, മണൽ കലർന്ന മണ്ണ്, അതോ അറിയില്ലേ?`,
    askAcresPrompt: (soilLabel) =>
      `${soilLabel === 'unknown' ? 'മണ്ണ് കൃത്യമായി അറിയില്ലെങ്കിലും കുഴപ്പമില്ല — ഈ അനിശ്ചിതത്വം വ്യക്തമായി സൂചിപ്പിച്ച് മണ്ണ് പരിശോധനയും പ്രാദേശിക സഹായവും നിർദ്ദേശിക്കും.' : `രേഖപ്പെടുത്തി (${soilLabel}).`} കൃഷിയിടം എത്ര ഏക്കറുണ്ട്?`,
    askSeasonPrompt: (acresLabel) =>
      `ശരി (${acresLabel}). അടുത്ത വിള ഏത് സീസണിൽ അല്ലെങ്കിൽ ഏത് മാസത്തിലാണ് നടാൻ ഉദ്ദേശിക്കുന്നത്?`,
    askWaterloggingPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'വിതയ്ക്കൽ സീസൺ ഇതുവരെ തീരുമാനിച്ചിട്ടില്ലെന്ന് രേഖപ്പെടുത്തി.' : `ശരി (${seasonLabel}).`} കഴിഞ്ഞ മഴയിൽ പ്രധാനമായും എന്ത് പ്രശ്നമാണ് ഉണ്ടായത്?`,
    askPestAndDrainagePrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'വിതയ്ക്കൽ സീസൺ ഇതുവരെ തീരുമാനിച്ചിട്ടില്ല.' : `ശരി (${seasonLabel}).`} കീടബാധ മൂലമാണ് വിള നശിച്ചതെന്ന് പറഞ്ഞല്ലോ — മഴ പെയ്യുമ്പോൾ പാടത്ത് വെള്ളം കെട്ടിനിൽക്കാറുണ്ടോ അതോ വേഗം ഒഴുകിപ്പോകാറുണ്ടോ?`,
    askFieldDrainageNeutralPrompt: (seasonLabel) =>
      `${seasonLabel === 'unknown' ? 'വിതയ്ക്കൽ സീസൺ ഇതുവരെ തീരുമാനിച്ചിട്ടില്ല.' : `ശരി (${seasonLabel}).`} കനത്ത മഴ പെയ്യുമ്പോൾ നിങ്ങളുടെ പാടത്തെ നീർവാർച്ച എങ്ങനെയാണ്?`,
    pestPrecautionsBlock:
      `• കീടനിയന്ത്രണവും വെള്ളപ്പൊക്ക മുൻകരുതലും:\n` +
      `  – ഒരേ വിള കുടുംബം തുടർച്ചയായി നടാതെ വിളമാറ്റം നടത്തുന്നത് കീടങ്ങളുടെ ആവർത്തനം തടയും.\n` +
      `  – വിതയ്ക്കുന്നതിന് മുമ്പ് വരമ്പുകളും അവശിഷ്ടങ്ങളും വൃത്തിയാക്കി, കൃഷിഭവനിൽ നിന്ന് അനുയോജ്യമായ പ്രതിരോധ ഇനങ്ങൾ ചോദിച്ചറിയുക.\n`,
    futureLossChecklistScreen: (hasLoc) =>
      `ഭാവിയിൽ വിളനാശം സംഭവിച്ചാൽ ഉടൻ ചെയ്യേണ്ടവ${hasLoc ? ` (${hasLoc})` : ''}:\n\n1. തീയതി സഹിതം ഫോട്ടോയും വീഡിയോയും എടുക്കുക: പാടം വൃത്തിയാക്കുന്നതിന് മുമ്പ് നാശം സംഭവിച്ച ഭാഗങ്ങൾ ചിത്രീകരിക്കുക.\n2. വിവരങ്ങൾ കുറിച്ചുവയ്ക്കുക: മഴ പെയ്ത തീയതി, വിളയുടെ ഘട്ടം, നാശത്തിന്റെ സ്വഭാവം (വെള്ളക്കെട്ട്, ഒലിച്ചുപോകൽ, കാറ്റിൽ വീഴൽ), ഏകദേശ ഏക്കർ എന്നിവ എഴുതുക.\n3. കൃഷിഭവനിലും കൃഷി ഓഫീസറെയും ഉടൻ അറിയിച്ച് കൃഷി രജിസ്ട്രേഷൻ വിവരങ്ങൾ പരിശോധിക്കുക.\n4. ഇൻഷുറൻസ് ഉണ്ടെങ്കിൽ മാത്രം (നിബന്ധന): സജീവമായ PMFBY പോളിസി ഉണ്ടെങ്കിൽ സമയപരിധിക്കുള്ളിൽ ബാങ്കിലോ pmfby.gov.in (ഹെൽപ്പ്‌ലൈൻ 14447 — നിലവിലെ പോളിസി നിബന്ധനകൾ പരിശോധിക്കുക) വഴിയോ അറിയിക്കുക.\n5. രസീതുകൾ സൂക്ഷിക്കുക. ശ്രദ്ധിക്കുക: നഷ്ടപരിഹാരമോ ഇൻഷുറൻസ് തുകയോ മുൻകൂട്ടി ഉറപ്പ് നൽകാൻ കഴിയില്ല.`,
    futureLossChecklistVoice:
      'ഭാവിയിൽ വിള നശിച്ചാൽ ഉടൻ തീയതി സഹിതം ഫോട്ടോ എടുത്ത് കൃഷിഭവനിൽ അറിയിക്കുക. ഇൻഷുറൻസ് ഉണ്ടെങ്കിൽ മാത്രം സമയപരിധിക്കുള്ളിൽ 14447 വഴി റിപ്പോർട്ട് ചെയ്യുക.',
    officialLinksScreen:
      'ഔദ്യോഗിക കാർഷിക സർവ്വകലാശാല (KAU / ANGRAU), ICAR-CRIDA, സംസ്ഥാന കൃഷി വകുപ്പ് വെബ്‌സൈറ്റുകൾ താഴെ നൽകിയിട്ടുണ്ട്. നിലവിലെ സീസൺ നിർദ്ദേശങ്ങൾക്ക് കൃഷിഭവനുമായി ബന്ധപ്പെടുക.',
    officialLinksVoice:
      'ഔദ്യോഗിക കൃഷി വെബ്‌സൈറ്റുകൾ സ്ക്രീനിൽ നൽകിയിട്ടുണ്ട്. ഇപ്പോഴത്തെ സീസൺ വിവരങ്ങൾക്ക് കൃഷിഭവൻ വഴി ഉറപ്പുവരുത്തുക.',
    askAnotherPrompt:
      'ശരി കർഷകനേ, മണ്ണ് പരിശോധന, വിത്തുകൾ, നീർവാർച്ച അല്ലെങ്കിൽ ഇൻഷുറൻസ് സംബന്ധിച്ച മറ്റൊരു ചോദ്യം സംസാരിച്ചോ ടൈപ്പ് ചെയ്തോ ചോദിക്കാം.',
    icarLinkTitle: 'ICAR-CRIDA കാർഷിക അടിയന്തര പദ്ധതികൾ (icar-crida.res.in)',
    icarLinkDesc: 'കാലാവസ്ഥാ വ്യതിയാനത്തിനും വരൾച്ച/അതിവർഷത്തിനുമുള്ള ചരിത്രപരമായ മാർഗ്ഗരേഖ.',
    notProvidedLabel: 'അറിയില്ല / ഉറപ്പില്ല',
    fieldLabels: {
      location: 'സ്ഥലം',
      irrigation: 'ജലസേചനം',
      soil: 'മണ്ണിനം',
      acres: 'വിസ്തീർണ്ണം',
      season: 'വിതയ്ക്കൽ സീസൺ',
      waterlogging: 'മഴക്കെടുതി സ്വഭാവം',
      pestHistory: 'കീടബാധയും നീർവാർച്ചയും',
    },
  },
};

const LIMITED_BOREWELL_LABEL = {
  en: 'Limited borewell irrigation',
  te: 'కొద్దిపాటి బోరు నీరు మాత్రమే',
  ta: 'குறைந்த ஆழ்துளை கிணற்றுப் பாசனம்',
  kn: 'ಸೀಮಿತ ಬೋರ್‌ವೆಲ್ ನೀರಾವರಿ',
  ml: 'പരിമിത കുഴൽക്കിണർ ജലസേചനം',
};

function parseIrrigation(text, pack, languageId = 'en') {
  // IMPORTANT: Check limited irrigation / limited borewell BEFORE unrestricted borewell
  if (
    /(limited\s*borewell|low\s*borewell|limited\s*irrigation|supplemental\s*irrigation|scarcity|కొద్దిపాటి\s*(?:బోరు|నీరు)|తక్కువ\s*బోరు|అప్పుడప్పుడు\s*నీరు|குறைந்த\s*(?:போர்வெல்|ஆழ்துளை|நீர்ப்பாசனம்)|ಸೀಮಿತ\s*(?:ಬೋರ್|ನೀರಾವರಿ)|ಕಡಿಮೆ\s*ಬೋರ್|പരിമിത\s*(?:ജലസേചനം|കുഴൽക്കിണർ)|കുറഞ്ഞ\s*(?:കുഴൽക്കിണർ|വെള്ളം))/i.test(
      text
    )
  ) {
    const isBoreLimited = /(borewell|బోరు|போர்|ஆழ்துளை|ಬೋರ್|കുഴൽക്കിണർ)/i.test(text);
    return {
      code: 'limited',
      isBorewellLimited: isBoreLimited,
      label: isBoreLimited
        ? LIMITED_BOREWELL_LABEL[languageId] || LIMITED_BOREWELL_LABEL.en
        : pack.irrigationOptions[4],
    };
  }
  if (/(rainfed|rain fed|only rain|వర్షాధారం|వర్షాధార|మానవారి|மானாவாரி|மழை மட்டும்|ಮಳೆ ಆಧಾರಿತ|മഴയെ ആശ്രയിച്ച്)/i.test(text)) {
    return { code: 'rainfed', isBorewellLimited: false, label: pack.irrigationOptions[0] };
  }
  if (/(borewell|bore well|tubewell|బోరు\s*బావి|బోర్‌?వెల్|బోరు(?=\s|$|[,.?!])|ஆழ்துளை|போர்வெல்|ಬೋರ್|കുഴൽക്കിണർ|കിണർ)/i.test(text)) {
    return { code: 'borewell', isBorewellLimited: false, label: pack.irrigationOptions[1] };
  }
  if (/(canal|కాలువ(?:\s*నీరు)?|கால்வாய்|ಕಾಲುವೆ|കനാൽ)/i.test(text)) {
    return { code: 'canal', isBorewellLimited: false, label: pack.irrigationOptions[2] };
  }
  if (/(?:\btank\b|\bpond\b|చెరువు(?:\s*నీరు)?|(?:^|\s)కుంట(?:\s|$|[,.?!])|குளம்|ஏரி|ಕೆರೆ|കുളം)/i.test(text)) {
    return { code: 'tank', isBorewellLimited: false, label: pack.irrigationOptions[3] };
  }
  return null;
}

function parseSoil(text, pack) {
  if (/(red soil|red loam|ఎర్ర\s*నేల|ఎర్ర(?=\s|$|[,.?!])|செம்மண்|ಕೆಂಪು\s*ಮಣ್ಣು|ചെമ്മണ്ണ്)/i.test(text)) {
    return { code: 'red', label: pack.soilOptions[0] };
  }
  if (/(black soil|regur|నల్ల\s*రేగడి|నల్ల\s*నేల|కరిసల్|கரிசல்|ಕಪ್ಪು\s*ಮಣ್ಣು|കരിമണ്ണ്)/i.test(text)) {
    return { code: 'black', label: pack.soilOptions[1] };
  }
  if (/(sandy|loamy|ఇసుక|గరప\s*నేల|மணல்|ಮರಳು|മണൽ)/i.test(text)) {
    return { code: 'sandy', label: pack.soilOptions[2] };
  }
  return null;
}

function parseAcres(text, languageId = 'en') {
  if (/(up to 1|1–3|1-3|3–5|3-5|more than 5|1 ఎకరా లోపు|1 ఎకరా|1–3 ఎకరాలు|3–5 ఎకరాలు|5 ఎకరాలకు|1 ஏக்கர்|1–3 ஏக்கர்|3–5 ஏக்கர்|5 ஏக்கருக்கு|1 ಎಕರೆ|1–3 ಎಕರೆ|3–5 ಎಕರೆ|5 ಎಕರೆಗಿಂತ|1 ഏക്കർ|1–3 ഏക്കർ|3–5 ഏക്കർ|5 ഏക്കറിൽ)/i.test(text)) {
    return text.trim();
  }
  const m = text.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|ఎకరాలు|ఎకరాల|ఎకరా|ఎకరం|ஏக்கர்|ಎಕರೆ|ഏക്കർ)/i);
  if (m) {
    const isSingularOne = Number(m[1]) === 1;
    const unitMap = {
      en: isSingularOne ? 'acre' : 'acres',
      te: isSingularOne ? 'ఎకరం' : 'ఎకరాలు',
      ta: 'ஏக்கர்',
      kn: 'ಎಕರೆ',
      ml: 'ഏക്കർ',
    };
    return `${m[1]} ${unitMap[languageId] || (isSingularOne ? 'acre' : 'acres')}`;
  }
  return null;
}

function parseSeason(text, pack) {
  if (/(kharif|monsoon|\b(?:jun|june|jul|july|aug|august|sep|sept|september)\b|ఖరీఫ్|వర్షాకాలం|జూన్|జూలై|காரீஃப்|தென்மேற்கு|ஜூன்|ಖಾರಿಫ್|ಮುಂಗಾರು|ഖാരിഫ്|മഴക്കാലം)/i.test(text)) {
    return { code: 'kharif', label: pack.seasonOptions[0] };
  }
  if (/(rabi|post-monsoon|\b(?:oct|october|nov|november|dec|december|jan|january|feb|february)\b|రబీ|శీతాకాలం|అక్టోబర్|నవంబర్|ரபி|பின்பருவம்|அக்|ರಬಿ|ಹಿಂಗಾರು|റാബി|മഞ്ഞുകാലം)/i.test(text)) {
    return { code: 'rabi', label: pack.seasonOptions[1] };
  }
  if (
    /(summer|\b(?:mar|march|apr|april|mar–may|in\s+may|may\s+month)\b|వేసవి|మార్చి|ఏప్రిల్|கோடை|ಬೇಸಿಗೆ|വേനൽക്കാലം)/i.test(text) ||
    /\bMay\b/.test(text)
  ) {
    return { code: 'summer', label: pack.seasonOptions[2] };
  }
  return null;
}

function parseWaterlogging(text, pack) {
  if (/(remained standing|standing water|waterlogged|stagnan|water stagnates|several days|చాలా రోజులు నీరు నిలిచి|నీరు నిలుస్తుంది|నీరు నిలిచిపోయింది|பல நாட்கள் தண்ணீர் தேங்கிய|தண்ணீரும் தேங்கும்|தண்ணீர் தேங்கியது|ಹಲವು ದಿನ ನೀರು ನಿಂತ|ನೀರು ನಿಲ್ಲುತ್ತದೆ|ನೀರು ನಿಂತಿತ್ತು|ദിവസങ്ങളോളം വെള്ളം കെട്ടി|വെള്ളവും കെട്ടിനിൽക്കും|വെള്ളം കെട്ടിനിന്നു)/i.test(text)) {
    return {
      code: 'standing',
      label: pack.pestAndDrainageOptions?.includes(text.trim())
        ? text.trim()
        : pack.waterloggingOptions[0],
    };
  }
  if (/(flowed through|flood runoff|flood\/runoff|washout|నీరు ప్రవహించి|వరద \/ నీటి ప్రవాహ|కొట్టుకుపోయింది|வெள்ள நீர் பாய்ந்த|வெள்ள நீர் பாயும்|ನೀರು ಹರಿದು ಕೊಚ್ಚಿ|ಪ್ರವಾಹ\/ನೀರು ಹರಿಯುವ|വെള്ളം ഒലിച്ചുപോയി|വെള്ളപ്പൊക്ക സാധ്യത)/i.test(text)) {
    return {
      code: 'runoff',
      label: pack.pestAndDrainageOptions?.includes(text.trim())
        ? text.trim()
        : pack.waterloggingOptions[1],
    };
  }
  if (/(lodged due to|పంట పడిపోయింది|பயிர் சாய்ந்தது|ಬೆಳೆ ಬಿದ್ದಿತು|വിള ചാഞ്ഞുവീണു)/i.test(text)) {
    return { code: 'lodging', label: pack.waterloggingOptions[2] };
  }
  if (/(drains quickly|నీరు త్వరగా పోతుంది|விரைவாக வடியும்|ಬೇಗನೆ ಬಸಿದುಹೋಗುತ್ತದೆ|വേഗം ഒഴുകിപ്പോകും)/i.test(text)) {
    return { code: 'drained', label: text.trim() };
  }
  return null;
}

const CONDITIONAL_FUTURE_RAIN_CUES =
  /(?:వరదలు|వర్షాలు|floods?|heavy\s+rain)\s*(?:వచ్చినా|పడతాయేమో|రాకుండా|withstand|resist|come\s+in\s+future|வந்தாலும்|ಬಂದರೂ|വന്നാലും)/gi;
const PAST_PEST_CUES =
  /(పురుగులు|పురుగు|దోమ|తెగులు|తెగుళ్ల|pest|pests|insects|worms|bugs|பூச்சி|புழு|நோய்|ಕೀಟ|ಹುಳ|ರೋಗ|കീട|പുഴു|രോഗ)/i;
const PAST_RAIN_LOSS_CUES =
  /(భారీ\s*వర్ష|వర్షాల\s*వల్ల|వర్షం\s*వల్ల|తుఫాను|మునిగిపో|heavy\s*rain|rain\s*damaged|flooded|submerged|கனமழை|வெள்ளம்|ಭಾರಿ\s*ಮಳೆ|ನೆರೆ|കനത്ത\s*മഴ|വെള്ളപ്പൊക്കം)/i;
const PAST_DROUGHT_CUES =
  /(కరువు|వర్షం\s*లేక|drought|no\s*rain|வறட்சி|ಬರಗಾಲ|വരൾച്ച)/i;

function detectPriorLossCause(turns = []) {
  for (const turn of turns) {
    const summaryCause = turn?.collectedSummary?.priorLossCause;
    if (summaryCause && ['rain', 'pest', 'drought'].includes(summaryCause)) {
      return summaryCause;
    }
    const q = (turn?.question || '').trim();
    if (!q) continue;
    const withoutConditionalFutureRain = q.replace(CONDITIONAL_FUTURE_RAIN_CUES, ' ');
    const hasPastRain = PAST_RAIN_LOSS_CUES.test(withoutConditionalFutureRain);
    const hasPastPest = PAST_PEST_CUES.test(withoutConditionalFutureRain);
    const hasPastDrought = PAST_DROUGHT_CUES.test(withoutConditionalFutureRain);

    if (hasPastPest && !hasPastRain) return 'pest';
    if (hasPastRain) return 'rain';
    if (hasPastDrought) return 'drought';
    if (hasPastPest) return 'pest';
  }
  return 'unknown';
}

export function extractDiversificationState(turns = [], languageId = 'en', explicitLocation = null) {
  const pack = LOCALE_PACK[languageId] || LOCALE_PACK.en;
  const location = resolveAdministrativeLocation(turns, languageId, explicitLocation);
  const priorLossCause = detectPriorLossCause(turns);
  const hasFuturePestConcern = turns.some((t) => PAST_PEST_CUES.test(t?.question || ''));

  const state = {
    location,
    priorLossCause,
    hasFuturePestConcern,
    previousCrop: null,
    irrigation: null,
    soil: null,
    acres: null,
    season: null,
    waterloggingHistory: null,
  };

  for (let i = 0; i < turns.length; i += 1) {
    const turn = turns[i];
    const summary = turn?.collectedSummary;
    if (summary && typeof summary === 'object') {
      if (!state.irrigation && summary.irrigation) {
        if (summary.irrigation === 'unknown') {
          state.irrigation = { code: 'unknown', isBorewellLimited: false, label: pack.irrigationOptions[5] };
        } else {
          state.irrigation = parseIrrigation(summary.irrigation, pack, languageId) || state.irrigation;
        }
      }
      if (!state.soil && summary.soil) {
        if (summary.soil === 'unknown') {
          state.soil = { code: 'unknown', label: pack.soilOptions[3] };
        } else {
          state.soil = parseSoil(summary.soil, pack) || state.soil;
        }
      }
      if (!state.acres && summary.acres) {
        state.acres = summary.acres;
      }
      if (!state.season && summary.season) {
        if (summary.season === 'unknown') {
          state.season = { code: 'unknown', label: pack.seasonOptions[3] };
        } else {
          state.season = parseSeason(summary.season, pack) || state.season;
        }
      }
      if (!state.waterloggingHistory && summary.waterlogging) {
        state.waterloggingHistory = parseWaterlogging(summary.waterlogging, pack) || state.waterloggingHistory;
      }
    }

    const q = (turn?.question || '').trim();
    if (!q) continue;
    const prevOpts = turns[i - 1]?.options || [];
    const prevAnswer = turns[i - 1]?.answer || '';

    if (!state.previousCrop && PADDY_CUE.test(q)) {
      state.previousCrop = pack.cropsLabel.paddy;
    }

    const askedIrrigation = prevOpts[0] === pack.irrigationOptions[0];
    const askedSoil =
      prevOpts[0] === pack.soilOptions[0] || /(నేల రకం|soil.*type|ಮಣ್ಣು ಯಾವ|മണ്ണ് ഏത്|மண் வகை)/i.test(prevAnswer);
    const askedAcres =
      prevOpts[0] === pack.acresOptions[0] || /(ఎన్ని ఎకరాలు|how many acres|ಎಷ್ಟು ಎಕರೆ|എത്ര ഏക്കർ|எத்தனை ஏக்கர்)/i.test(prevAnswer);
    const askedSeason =
      prevOpts[0] === pack.seasonOptions[0] || /(ఏ సీజన్|sowing season|ಯಾವ ಋತು|ഏത് സീസണിൽ|எந்த பருவம்)/i.test(prevAnswer);
    const askedWaterlogging =
      prevOpts[0] === pack.waterloggingOptions[0] ||
      prevOpts[0] === pack.pestAndDrainageOptions?.[0] ||
      /(నష్టం ప్రధానంగా|పురుగుల నష్టం జరిగిందని|నీరు ఎలా పోతుంది|what happened most|pest damage you mentioned|handle heavy rain|ಮುಖ್ಯವಾಗಿ ಯಾವ|ಕೀಟ ಬಾಧೆಯಿಂದ|ಪ್ರವಾಹ|പ്രധാനമായും എന്ത്|കീടബാധ മൂലമാണ്|മുഖ്യമായി என்ன|பூச்சித் தாக்குதல்)/i.test(prevAnswer);

    const irrHit = parseIrrigation(q, pack, languageId);
    if (irrHit) {
      state.irrigation = irrHit;
    } else if (!state.irrigation && askedIrrigation && UNKNOWN_CUE.test(q)) {
      state.irrigation = { code: 'unknown', isBorewellLimited: false, label: pack.irrigationOptions[5] };
    }

    const soilHit = parseSoil(q, pack);
    if (soilHit) {
      state.soil = soilHit;
    } else if (!state.soil && askedSoil && UNKNOWN_CUE.test(q)) {
      state.soil = { code: 'unknown', label: pack.soilOptions[3] };
    }

    const acresHit = parseAcres(q, languageId);
    if (acresHit) {
      state.acres = acresHit;
    } else if (!state.acres && askedAcres && (/\d/.test(q) || UNKNOWN_CUE.test(q))) {
      state.acres = UNKNOWN_CUE.test(q) ? 'unknown' : q;
    }

    const seasonHit = parseSeason(q, pack);
    if (seasonHit) {
      state.season = seasonHit;
    } else if (!state.season && askedSeason && UNKNOWN_CUE.test(q)) {
      state.season = { code: 'unknown', label: pack.seasonOptions[3] };
    }

    const wlHit = parseWaterlogging(q, pack);
    if (wlHit) {
      state.waterloggingHistory = wlHit;
    } else if (
      !state.waterloggingHistory &&
      askedWaterlogging &&
      (/other|ఇతర|மற்றவை|ಇತರೆ|മറ്റു/i.test(q) || UNKNOWN_CUE.test(q))
    ) {
      state.waterloggingHistory = { code: 'other', label: pack.waterloggingOptions[3] };
    }
  }

  return state;
}

/**
 * Computes regional baseline vs preliminary field-condition candidates with explicit
 * uncertainty assessment (Priority 2 & Priority 3).
 */
function selectShortlistCrops(state, pack, languageId) {
  const c = pack.cropsLabel;
  const irr = state.irrigation?.code || 'unknown';
  const soil = state.soil?.code || 'unknown';
  const season = state.season?.code || 'unknown';
  const waterlog = state.waterloggingHistory?.code || 'other';
  const isAnantapur = Boolean(state.location?.isScarceRainfallBelt);

  const missingCriticalFields = [];
  if (irr === 'unknown') missingCriticalFields.push('irrigation');
  if (soil === 'unknown') missingCriticalFields.push('soil');
  if (season === 'unknown') missingCriticalFields.push('season');

  const hasMaterialUncertainty = irr === 'unknown' || soil === 'unknown';
  const uncertaintyLevel = hasMaterialUncertainty
    ? 'high'
    : season === 'unknown'
      ? 'moderate'
      : 'low';

  const regionalCropIds = isAnantapur
    ? ['redGram', 'groundnut', 'jowar', 'pearlMillet', 'horseGram']
    : ['redGram', 'jowar', 'greenGram', 'ragi', 'paddy'];

  let candidateIds;
  if (irr === 'unknown') {
    candidateIds = isAnantapur
      ? ['redGram', 'jowar', 'pearlMillet', 'horseGram']
      : ['redGram', 'jowar', 'greenGram', 'ragi'];
  } else if (irr === 'rainfed' || irr === 'limited') {
    if (isAnantapur) {
      if (season === 'rabi') {
        candidateIds = ['jowar', 'horseGram', 'cowpea', 'clusterBean'];
      } else if (soil === 'black' && waterlog !== 'standing') {
        candidateIds = ['redGram', 'jowar', 'cotton', 'horseGram'];
      } else if (soil === 'unknown' || waterlog === 'standing') {
        candidateIds = ['redGram', 'pearlMillet', 'jowar', 'horseGram'];
      } else {
        candidateIds = ['redGram', 'groundnut', 'pearlMillet', 'horseGram'];
      }
    } else {
      candidateIds = ['redGram', 'jowar', 'greenGram', 'ragi'];
    }
  } else if (soil === 'black') {
    candidateIds =
      waterlog !== 'standing' && season !== 'unknown'
        ? ['redGram', 'jowar', 'cotton', 'paddy']
        : ['redGram', 'jowar', 'cotton'];
  } else if (soil === 'unknown' || waterlog === 'standing') {
    // Do NOT put paddy forward blindly if soil drainage is unknown or field stayed waterlogged
    candidateIds = isAnantapur
      ? ['redGram', 'jowar', 'pearlMillet', 'groundnut'].slice(0, 3)
      : ['redGram', 'jowar', 'greenGram'];
  } else {
    candidateIds = isAnantapur
      ? ['groundnut', 'redGram', 'ragi', ...(waterlog !== 'standing' && season !== 'unknown' ? ['paddy'] : [])]
      : ['redGram', 'greenGram', 'jowar', ...(waterlog !== 'standing' && season !== 'unknown' ? ['paddy'] : [])];
  }

  const uniqueCandidateIds = [...new Set(candidateIds)].slice(0, 4);

  return {
    uncertaintyLevel,
    hasMaterialUncertainty,
    hasSeasonUncertainty: season === 'unknown',
    missingCriticalFields,
    regionalCropLabels: regionalCropIds.map((id) => c[id]),
    candidates: uniqueCandidateIds.map((id) => {
      const meta = (CROP_REASON_CAVEAT[id] && (CROP_REASON_CAVEAT[id][languageId] || CROP_REASON_CAVEAT[id].en)) || {
        reason: '',
        caveat: '',
      };
      return {
        id,
        label: c[id],
        reason: meta.reason,
        caveat: meta.caveat,
      };
    }),
  };
}

function buildFinalCopyByLanguage({
  languageId,
  pack,
  locDisplay,
  state,
  plan,
  cropListStr,
  regionalListStr,
  isSmallFarm,
  hasInsuranceSecondary,
}) {
  const fl = pack.fieldLabels;
  const irrLabel = state.irrigation?.label || pack.notProvidedLabel;
  const soilLabel = state.soil?.code === 'unknown' ? pack.notProvidedLabel : state.soil?.label || pack.notProvidedLabel;
  const acresLabel = state.acres === 'unknown' || !state.acres ? pack.notProvidedLabel : state.acres;
  const seasonLabel = state.season?.code === 'unknown' ? pack.notProvidedLabel : state.season?.label || pack.notProvidedLabel;
  const wlLabel = state.waterloggingHistory?.label || pack.notProvidedLabel;

  const missingSoilOrIrr = state.soil?.code === 'unknown' || state.irrigation?.code === 'unknown';
  const missingSeason = state.season?.code === 'unknown';
  const isStandingWater = state.waterloggingHistory?.code === 'standing';
  const isRainfedOrLimited = state.irrigation?.code === 'rainfed' || state.irrigation?.code === 'limited';
  const causeKey = state.priorLossCause || 'unknown';
  const wlLabelKey = causeKey === 'pest' ? fl.pestHistory : fl.waterlogging;
  const finalIntroText = pack.finalIntro?.[causeKey] || pack.finalIntro?.unknown || '';
  const showPestPrecautions = causeKey === 'pest' || Boolean(state.hasFuturePestConcern);

  if (languageId === 'en') {
    const missingItems = [];
    if (state.irrigation?.code === 'unknown') missingItems.push('irrigation reliability');
    if (state.soil?.code === 'unknown') missingItems.push('soil texture/depth');
    if (state.season?.code === 'unknown') missingItems.push('sowing season window');

    const candidateLines = plan.candidates
      .map((item) => `  • ${item.label}: ${item.reason}. Risk/Caveat: ${item.caveat}.`)
      .join('\n');

    const screen =
      `${finalIntroText}\n\n` +
      `Farmer & Field Context:\n` +
      `• ${fl.location}: ${locDisplay || 'General South India (no specific mandal confirmed)'}\n` +
      `• ${fl.irrigation}: ${irrLabel} | ${fl.soil}: ${soilLabel} | ${fl.acres}: ${acresLabel}\n` +
      `• ${fl.season}: ${seasonLabel} | ${wlLabelKey}: ${wlLabel}\n\n` +
      `1. Important Uncertainty & Scope Warnings:\n` +
      `${
        missingSoilOrIrr
          ? `• Material uncertainty warning: Because ${missingItems.join(' and ')} ${missingItems.length > 1 ? 'are' : 'is'} unknown, soil water retention and drainage response cannot be judged safely. Do NOT treat any option below as a definitive or "best crop" prescription for your land until a local Rythu Seva Kendra (RSK) / KVK / Agriculture Officer inspects your field or checks a soil sample.\n`
          : `• Verification warning: Even with your reported details, field slope, subsoil hardpan, and local pest pressure require RSK / KVK / Agriculture Officer verification before buying seeds—do not treat these candidates as an automatic "best crop" guarantee.\n`
      }` +
      `${
        missingSeason
          ? `• Missing sowing season notice: Because your sowing season is undecided/unknown, rainfed Kharif choices vs. residual-moisture Rabi choices will differ materially. Confirm the exact sowing month with your local officer before seed purchase.\n`
          : ''
      }` +
      `• No invented quantities & no profit guarantee: Rythu Mitra never fabricates seed varieties, seed rates, fertilizer or pesticide dosages, expected yields, or market prices, and returns/profits are never guaranteed.\n\n` +
      `2. Distinguishing Regional, Contingency, and Current-Season Advice:\n` +
      `• General regional crops (broadly cultivated in this belt across varied farms, not automatically suited to every field): ${regionalListStr}.\n` +
      `• Historical ICAR-CRIDA / ANGRAU contingency-plan reference (static past drought/delayed-rain framework, NOT a live forecast for this season): pulse and millet backups such as horse gram, cowpea, and cluster bean.\n` +
      `• Current-season sowing suitability (local check required): Rythu Mitra does NOT retrieve live IMD weather forecasts, live ANGRAU current-season bulletins, live soil lab reports, or live mandi prices. Check current-season advisories directly with your RSK / KVK (e.g., KVK Reddipalli for Sri Sathya Sai / Anantapur belt) or Agriculture Officer.\n\n` +
      `3. Candidate Crops to Evaluate Locally (Preliminary Options Only):\n${candidateLines}\n` +
      `${
        isRainfedOrLimited
          ? `• Water limit note: Because water access is rainfed or limited${state.irrigation?.isBorewellLimited ? ' (limited borewell)' : ''}, high-water paddy is avoided in this preliminary list.\n`
          : ''
      }` +
      `${
        isStandingWater
          ? `• Waterlogging note: Since water stayed standing on the field earlier, pulses and oilseeds carry root-rot risk unless surface drainage is cleared first.\n`
          : ''
      }\n` +
      `4. Crop Diversification Strategy:\n` +
      `• ${
        isSmallFarm
          ? 'Even on a smaller plot, separate higher-drained strips from lower moisture-holding pockets instead of risking 100% of the field on one single failure mode.'
          : 'Avoid planting 100% of your acreage into one crop; discuss splitting your land across two compatible crops (such as a pulse plus a millet where drainage fits) with your Agriculture Officer.'
      }\n\n` +
      `5. Heavy-Rainfall & Extreme Weather Precautions:\n` +
      `${showPestPrecautions ? pack.pestPrecautionsBlock : ''}` +
      `• Inspect field slope and keep boundary/surface drainage channels clear before sowing (do not alter major bunds blindly without checking natural runoff slope).\n` +
      `• Monitor official IMD / ANGRAU advisories directly before sowing and inspect crops immediately after storms.\n\n` +
      `${pack.futureLossChecklistScreen(locDisplay)}` +
      `${hasInsuranceSecondary ? `\n\n${pack.insuranceSecondaryNote}` : ''}`;

    const voice =
      `${
        missingSoilOrIrr
          ? 'Because your soil type or irrigation reliability is unknown, no single crop can be called best for your field yet. Preliminary regional options to verify locally include'
          : 'Based on your reported field conditions, preliminary candidate crops to evaluate with your local Agriculture Officer include'
      } ${cropListStr}. Keep surface drainage channels open, spread risk instead of planting only one crop, and confirm current-season seeds and soil checks at your Rythu Seva Kendra. Please review the full seasonal warning and future loss checklist on screen.`;

    return { screen, voice };
  }

  if (languageId === 'te') {
    const candidateLines = plan.candidates
      .map((item) => `  • ${item.label}: ${item.reason}. జాగ్రత్త: ${item.caveat}.`)
      .join('\n');

    const screen =
      `${finalIntroText}\n\n` +
      `మీ పొలం వివరాలు:\n` +
      `• ${fl.location}: ${locDisplay || 'మీ ప్రాంతం (ప్రత్యేక మండలం నిర్ధారించబడలేదు)'}\n` +
      `• ${fl.irrigation}: ${irrLabel} | ${fl.soil}: ${soilLabel} | ${fl.acres}: ${acresLabel}\n` +
      `• ${fl.season}: ${seasonLabel} | ${wlLabelKey}: ${wlLabel}\n\n` +
      `1. అనిశ్చితి మరియు భద్రతా హెచ్చరికలు:\n` +
      `${
        missingSoilOrIrr
          ? `• ముఖ్య గమనిక: నేల రకం లేదా నీటి సౌకర్యం వివరాలు తెలియని కారణంగా పొలంలో తేమ నిల్వ, నీరు దిగే స్వభావం ఖచ్చితంగా అంచనా వేయలేము. కాబట్టి స్థానిక రైతు సేవా కేంద్రం (RSK) / KVK / వ్యవసాయ అధికారి నేలను లేదా మట్టి నమూనాను పరిశీలించే వరకు ఏ ఒక్క పంటనూ "మీ పొలానికి ఉత్తమమైన పంట" అని నిర్ధారించలేము.\n`
          : `• స్థానిక తనిఖీ అవసరం: మీరు వివరాలు ఇచ్చినప్పటికీ, పొలం వాలు మరియు మట్టి లోతును స్థానిక RSK / KVK / వ్యవసాయ అధికారితో సరిచూసుకోకుండా విత్తనాలు కొనుగోలు చేయవద్దు.\n`
      }` +
      `${
        missingSeason
          ? `• సీజన్ తెలియని స్థితి: విత్తే సీజన్ ఇంకా ఖరారు కాని కారణంగా ఖరీఫ్ వర్షాకాల పంటలు, రబీ తేమ ఆధారిత పంటలు మారుతాయి. విత్తే ముందు ఖచ్చితమైన నెలను మీ అధికారితో నిర్ధారించుకోండి.\n`
          : ''
      }` +
      `• కల్పిత లెక్కలు లేవు: విత్తన రకాలు, విత్తన మోతాదు, ఎరువులు/మందుల కొలతలు, దిగుబడి లేదా మార్కెట్ ధరలను రైతు మిత్ర ఊహించి చెప్పదు; లాభాలకు హామీ ఇవ్వబడదు.\n\n` +
      `2. ప్రాంతీయ పంటలు vs ఆపత్కాలీన ప్రణాళిక vs ప్రస్తుత సీజన్ తేడా:\n` +
      `• ఈ ప్రాంతంలో సాధారణంగా సాగయ్యే పంటలు (అన్ని పొలాలకు ఒకేలా సరిపోవని గమనించండి): ${regionalListStr}.\n` +
      `• ICAR-CRIDA / ANGRAU చారిత్రక ఆపత్కాలీన ప్రణాళిక సూచనలు (ఇది పాత వర్షాభావ/ఆలస్యపు వర్షాల నమూనా సమాచారం మాత్రమే — ప్రస్తుత సీజన్ ప్రత్యక్ష వాతావరణ సలహా కాదు): ఆలస్యమైన పరిస్థితుల్లో ఉలవలు, అలసందలు, గోరుచిక్కుడు వంటివి.\n` +
      `• ప్రస్తుత సీజన్ నిర్ధారణ: రైతు మిత్ర లైవ్ IMD వాతావరణం, లైవ్ ANGRAU బులెటిన్లు, లైవ్ మట్టి రిపోర్టులు లేదా లైవ్ మార్కెట్ ధరలు తీసుకోదు. ప్రస్తుత సీజన్ విత్తన రకాల కోసం మీ RSK / KVK రెడ్డిపల్లి / వ్యవసాయ అధికారిని సంప్రదించండి.\n\n` +
      `3. పరిశీలించదగిన ప్రత్యామ్నాయ పంటలు (ప్రాథమిక ఎంపికలు మాత్రమే):\n${candidateLines}\n` +
      `${
        isRainfedOrLimited
          ? `• నీటి పరిమితి గమనిక: పూర్తిగా వర్షాధారం లేదా కొద్దిపాటి నీరు${state.irrigation?.isBorewellLimited ? ' (తక్కువ బోరు నీరు)' : ''} మాత్రమే ఉన్నందున ఎక్కువ నీరు కోరే వరిని ఈ జాబితాలో చేర్చలేదు.\n`
          : ''
      }` +
      `${
        isStandingWater
          ? `• నీరు నిలిచే గమనిక: గతంలో పొలంలో నీరు చాలా రోజులు నిలిచిపోయినందున మురుగు నీటి కాలువలు సరిచేయకపోతే పప్పుధాన్యాలు, వేరుశనగకు వేరుకుళ్ళు ప్రమాదం ఉంటుంది.\n`
          : ''
      }\n` +
      `4. నష్ట భయ నివారణ & విభజన (పంట మార్పిడి):\n` +
      `• ${
        isSmallFarm
          ? 'పొలం చిన్నదైనా నీరు నిలిచే లోతట్టు భాగం మరియు ఎత్తు భాగాన్ని బట్టి విభజించి వేయడం వల్ల ఒకేసారి మొత్తం నష్టపోయే ప్రమాదం తగ్గుతుంది.'
          : 'మొత్తం పొలంలో ఒకే పంట వేయకుండా, మీ నేల మరియు నీటి వసతి బట్టి రెండు అనుకూలమైన పంటలుగా విభజించడంపై వ్యవసాయ అధికారితో చర్చించండి.'
      }\n\n` +
      `5. భవిష్యత్తు భారీ వర్షాల జాగ్రత్తలు:\n` +
      `${showPestPrecautions ? pack.pestPrecautionsBlock : ''}` +
      `• విత్తే ముందే పొలం వాలును బట్టి డ్రైనేజీ గట్లు మరియు కాలువలు శుభ్రంగా ఉంచండి (వాలు చూడకుండా పెద్ద భూమి మార్పులు చేయవద్దు).\n` +
      `• ప్రభుత్వ IMD / ANGRAU వాతావరణ హెచ్చరికలను నేరుగా గమనిస్తూ, భారీ వర్షాల తర్వాత పొలాన్ని వెంటనే పరిశీలించండి.\n\n` +
      `${pack.futureLossChecklistScreen(locDisplay)}` +
      `${hasInsuranceSecondary ? `\n\n${pack.insuranceSecondaryNote}` : ''}`;

    const voice =
      `${
        missingSoilOrIrr
          ? 'మీ నేల రకం లేదా నీటి సౌకర్యం ఖచ్చితంగా తెలియని కారణంగా ఒక్క పంటనే ఉత్తమమైనదని చెప్పలేము. స్థానిక రైతు సేవా కేంద్రంలో తనిఖీ చేయించి పరిశీలించదగిన పంటలు:'
          : 'మీ పొలం పరిస్థితుల ప్రకారం స్థానిక రైతు సేవా కేంద్రం సలహాతో పరిశీలించదగిన పంటలు:'
      } ${cropListStr}. ఒకే పంటపై ఆధారపడకుండా విభజన చేయడం మరియు పొలంలో నీరు నిలవకుండా డ్రైనేజీ జాగ్రత్తలు తీసుకోవడం ముఖ్యం. పూర్తి ప్రణాళిక మరియు భవిష్యత్తు నష్ట నివారణ చెక్‌లిస్ట్ తెరపై చూడండి.`;

    return { screen, voice };
  }

  if (languageId === 'ta') {
    const candidateLines = plan.candidates
      .map((item) => `  • ${item.label}: ${item.reason}. எச்சரிக்கை: ${item.caveat}.`)
      .join('\n');

    const screen =
      `${finalIntroText}\n\n` +
      `உங்கள் வயல் விவரங்கள்:\n` +
      `• ${fl.location}: ${locDisplay || 'உங்கள் பகுதி (குறிப்பிட்ட வட்டம் உறுதி செய்யப்படவில்லை)'}\n` +
      `• ${fl.irrigation}: ${irrLabel} | ${fl.soil}: ${soilLabel} | ${fl.acres}: ${acresLabel}\n` +
      `• ${fl.season}: ${seasonLabel} | ${wlLabelKey}: ${wlLabel}\n\n` +
      `1. நிச்சயமற்ற நிலை & பாதுகாப்பு எச்சரிக்கைகள்:\n` +
      `${
        missingSoilOrIrr
          ? `• முக்கிய எச்சரிக்கை: மண் வகை அல்லது நீர்ப்பாசன நிலை சரியாகத் தெரியாததால், மண்ணின் ஈரப்பதம் பிடிப்பு மற்றும் நீர் வடியும் தன்மையைத் துல்லியமாக கணிக்க இயலாது. உள்ளூர் வேளாண் விரிவாக்க மையம் அல்லது வேளாண் அலுவலர் வயலைப் பரிசோதித்து மண் சோதனை செய்யும் வரை எந்தப் பயிரையும் "உங்கள் நிலத்திற்குச் சிறந்தது" எனத் தீர்மானிக்கக் கூடாது.\n`
          : `• உள்ளூர் சரிபார்ப்பு அவசியம்: விதை வாங்குவதற்கு முன் வயலின் சரிவு மற்றும் மண் ஆழத்தை உங்கள் வேளாண் அலுவலரிடம் உறுதிப்படுத்த வேண்டும்; இவை உறுதியான பரிந்துரையாகக் கருதக் கூடாது.\n`
      }` +
      `${
        missingSeason
          ? `• விதைப்புப் பருவம் குறித்த எச்சரிக்கை: விதைக்கும் பருவம் இன்னும் முடிவு செய்யப்படாததால் மானாவாரி மற்றும் பின்பருவப் பயிர் தேர்வு மாறும். விதைக்கு முன் சரியான பருவத்தை அதிகாரியிடம் உறுதி செய்யுங்கள்.\n`
          : ''
      }` +
      `• கற்பனை அளவுகள் இல்லை: விதை இரகங்கள், விதை அளவு, உரம் அல்லது பூச்சிக்கொல்லி அளவுகள், மகசூல் மற்றும் சந்தை விலைகளை நாங்கள் கணிப்பதில்லை; லாபத்திற்கு உத்தரவாதம் இல்லை.\n\n` +
      `2. பிராந்தியப் பயிர்கள், அவசரகால வழிகாட்டி & நடப்பு பருவ வேறுபாடு:\n` +
      `• இப்பகுதியில் பொதுவாகப் பயிரிடப்படும் பயிர்கள் (எல்லா வயல்களுக்கும் தானாகப் பொருந்தும் எனக் கொள்ளக் கூடாது): ${regionalListStr}.\n` +
      `• ICAR-CRIDA / ANGRAU வரலாற்று அவசரகால திட்டக் குறிப்பு (இது கடந்த கால வானிலை மாறுபாடுகளுக்கான நிலையான வழிகாட்டி மட்டுமே; இந்தப் பருவ வானிலை அறிவிப்பு அல்ல): தாமதமான மழைக்கு கொள்ளு, தட்டைப்பயறு, கொத்தவரை போன்றவை.\n` +
      `• நடப்பு பருவச் சரிபார்ப்பு: ரைது மித்ரா நேரடி வானிலை அறிவிப்புகளையோ, நேரடி பல்கலைக்கழக செய்திகளையோ, நேரடி மண் ஆய்வு அறிக்கையையோ, சந்தை விலையையோ இணைப்பிலிருந்து எடுப்பதில்லை. இந்தப் பருவத்திற்கான இரகங்களை உங்கள் வேளாண் அலுவலரிடம் சரிபார்க்கவும்.\n\n` +
      `3. உள்ளூர் ஆய்வுடன் பரிசீலிக்கத்தக்க மாற்றுப் பயிர்கள் (முதற்கட்டத் தேர்வுகள் மட்டுமே):\n${candidateLines}\n` +
      `${
        isRainfedOrLimited
          ? `• நீர் வரம்புக் குறிப்பு: மானாவாரி அல்லது குறைந்த நீர்ப்பாசனம் மட்டுமே உள்ளதால் அதிகத் தண்ணீர் தேவைப்படும் நெற்பயிர் இந்தப் பட்டியலில் தவிர்க்கப்பட்டுள்ளது.\n`
          : ''
      }` +
      `${
        isStandingWater
          ? `• நீர் தேக்கக் குறிப்பு: முன்பு வயலில் பல நாட்கள் தண்ணீர் தேங்கியதால் வடிகால் வசதியைச் சரி செய்யாமல் பயறு வகைகள் அல்லது நிலக்கடலை இட்டால் வேர் அழுகல் அபாயம் ஏற்படும்.\n`
          : ''
      }\n` +
      `4. பயிர் மாற்று & இடர் பகிர்வு உத்தி:\n` +
      `• ${
        isSmallFarm
          ? 'சிறிய நிலமாக இருந்தாலும் மேடான பகுதி மற்றும் நீர் தேங்கும் தாழ்வான பகுதியைப் பிரித்துப் பயிரிட்டால் ஒரே நேரத்தில் முழு நஷ்டம் ஏற்படுவதைக் குறைக்கலாம்.'
          : 'முழு வயலிலும் ஒரே பயிரை இடாமல், மண் மற்றும் நீர் நிலைக்கு ஏற்ப இரண்டு இணக்கமான பயிர்களாகப் பிரித்து இடுவது குறித்து வேளாண் அலுவலருடன் ஆலோசிக்கவும்.'
      }\n\n` +
      `5. கனமழை முன்னெச்சரிக்கை நடவடிக்கைகள்:\n` +
      `${showPestPrecautions ? pack.pestPrecautionsBlock : ''}` +
      `• விதைப்பதற்கு முன்பே வயல் சரிவுக்கு ஏற்ப வடிகால் கால்வாய்களையும் வரப்புகளையும் சுத்தமாக வைத்திருக்கவும்.\n` +
      `• அரசு வானிலை எச்சரிக்கைகளைப் பின்பற்றி கனமழைக்குப் பிறகு வயலை உடனே ஆய்வு செய்யவும்.\n\n` +
      `${pack.futureLossChecklistScreen(locDisplay)}` +
      `${hasInsuranceSecondary ? `\n\n${pack.insuranceSecondaryNote}` : ''}`;

    const voice =
      `${
        missingSoilOrIrr
          ? 'உங்கள் மண் வகை அல்லது நீர்ப்பாசனம் தெளிவாகத் தெரியாததால் எந்தப் பயிரையும் உறுதியாகச் சிறந்தது எனக் கூற இயலாது. உங்கள் வேளாண் அலுவலரிடம் சரிபார்த்து பரிசீலிக்க வேண்டிய பயிர்கள்:'
          : 'உங்கள் வயல் விவரங்களின் அடிப்படையில் வேளாண் அலுவலரின் ஆலோசனையுடன் பரிசீலிக்கத்தக்க பயிர்கள்:'
      } ${cropListStr}. ஒரே பயிரை மட்டும் நம்பாமல் பயிரைப் பிரித்து சாகுபடி செய்வதும் வடிகால் வசதியைச் சரி செய்வதும் முக்கியம். முழு விவரங்களும் எதிர்காலப் பயிர் சேத சரிபார்ப்புப் பட்டியலும் திரையில் உள்ளன.`;

    return { screen, voice };
  }

  if (languageId === 'kn') {
    const candidateLines = plan.candidates
      .map((item) => `  • ${item.label}: ${item.reason}. ಎಚ್ಚರಿಕೆ: ${item.caveat}.`)
      .join('\n');

    const screen =
      `${finalIntroText}\n\n` +
      `ನಿಮ್ಮ ಹೊಲದ ವಿವರಗಳು:\n` +
      `• ${fl.location}: ${locDisplay || 'ನಿಮ್ಮ ಪ್ರದೇಶ (ನಿರ್ದಿಷ್ಟ ತಾಲ್ಲೂಕು ದೃಢೀಕರಿಸಲಾಗಿಲ್ಲ)'}\n` +
      `• ${fl.irrigation}: ${irrLabel} | ${fl.soil}: ${soilLabel} | ${fl.acres}: ${acresLabel}\n` +
      `• ${fl.season}: ${seasonLabel} | ${wlLabelKey}: ${wlLabel}\n\n` +
      `1. ಅನಿಶ್ಚಿತತೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಗಳು:\n` +
      `${
        missingSoilOrIrr
          ? `• ಪ್ರಮುಖ ಅನಿಶ್ಚಿತತೆಯ ಎಚ್ಚರಿಕೆ: ಮಣ್ಣಿನ ವಿಧ ಅಥವಾ ನೀರಾವರಿ ಸೌಲಭ್ಯ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದ ಕಾರಣ ಮಣ್ಣಿನ ತೇವಾಂಶ ಹಿಡಿದಿಡುವ ಮತ್ತು ನೀರು ಬಸಿದುಹೋಗುವ ಗುಣವನ್ನು ಖಚಿತಪಡಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ಸ್ಥಳೀಯ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿ ಹೊಲ ಮತ್ತು ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡುವವರೆಗೆ ಯಾವುದೇ ಬೆಳೆಯನ್ನು "ನಿಮ್ಮ ಜಮೀನಿಗೆ ಉತ್ತಮ ಬೆಳೆ" ಎಂದು ನಿರ್ಧರಿಸಬಾರದು.\n`
          : `• ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯ: ನೀವು ಮಾಹಿತಿ ನೀಡಿದ್ದರೂ, ಹೊಲದ ಇಳಿಜಾರು ಮತ್ತು ಮಣ್ಣಿನ ಆಳವನ್ನು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಕೃಷಿ ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿದ ನಂತರವೇ ಬೀಜ ಖರೀದಿಸಿ.\n`
      }` +
      `${
        missingSeason
          ? `• ಬಿತ್ತನೆ ಋತು ತಿಳಿಯದ ಎಚ್ಚರಿಕೆ: ಬಿತ್ತನೆ ಋತು ಇನ್ನೂ ನಿರ್ಧಾರವಾಗದ ಕಾರಣ ಮುಂಗಾರು ಮತ್ತು ಹಿಂಗಾರು ಆಯ್ಕೆಗಳು ಭಿನ್ನವಾಗಿರುತ್ತವೆ. ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಸರಿಯಾದ ಸಮಯವನ್ನು ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.\n`
          : ''
      }` +
      `• ಕಾಲ್ಪನಿಕ ಲೆಕ್ಕಗಳಿಲ್ಲ: ಬೀಜದ ತಳಿಗಳು, ಬಿತ್ತನೆ ಪ್ರಮಾಣ, ಗೊಬ್ಬರ ಅಥವಾ ಔಷಧಿ ಪ್ರಮಾಣ, ಇಳುವರಿ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ದರಗಳನ್ನು ನಾವು ಊಹಿಸಿ ಹೇಳುವುದಿಲ್ಲ; ಲಾಭಕ್ಕೆ ಯಾವುದೇ ಖಾತರಿ ಇಲ್ಲ.\n\n` +
      `2. ಪ್ರಾದೇಶಿಕ ಬೆಳೆಗಳು, ಆಕಸ್ಮಿಕ ಯೋಜನೆ ಮತ್ತು ಪ್ರಸ್ತುತ ಹಂಗಾಮಿನ ವ್ಯತ್ಯಾಸ:\n` +
      `• ಈ ಭಾಗದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಬೆಳೆಯುವ ಬೆಳೆಗಳು (ಪ್ರತಿ ಹೊಲಕ್ಕೂ ತಕ್ಷಣ ಸೂಕ್ತವೆಂದು ಭಾವಿಸಬೇಡಿ): ${regionalListStr}.\n` +
      `• ICAR-CRIDA / ANGRAU ಐತಿಹಾಸಿಕ ಆಕಸ್ಮಿಕ ಯೋಜನೆಯ ಮಾಹಿತಿ (ಇದು ಹಿಂದಿನ ಮಳೆ ವೈಪರೀತ್ಯಗಳಿಗೆ ಸಿದ್ಧಪಡಿಸಿದ ಸ್ಥಿರ ಮಾರ್ಗದರ್ಶಿಯೇ ಹೊರತು ಪ್ರಸ್ತುತ ಹಂಗಾಮಿನ ನೇರ ಹವಾಮಾನ ಸಲಹೆಯಲ್ಲ): ತಡವಾದ ಮಳೆಗೆ ಹುರುಳಿ, ಅಲಸಂದೆ, ಗೋರಿಕಾಯಿ ಮುಂತಾದವು.\n` +
      `• ಪ್ರಸ್ತುತ ಹಂಗಾಮಿನ ಪರಿಶೀಲನೆ: ರೈತ ಮಿತ್ರ ನೇರ IMD ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ, ನೇರ ANGRAU ಪ್ರಕಟಣೆಗಳು, ನೇರ ಮಣ್ಣು ಪರೀಕ್ಷಾ ವರದಿ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯುವುದಿಲ್ಲ. ಈ ಹಂಗಾಮಿನ ಸೂಕ್ತ ತಳಿಗಳಿಗಾಗಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.\n\n` +
      `3. ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆಯೊಂದಿಗೆ ಪರಿಗಣಿಸಬಹುದಾದ ಪರ್ಯಾಯ ಬೆಳೆಗಳು (ಪ್ರಾಥಮಿಕ ಆಯ್ಕೆಗಳು ಮಾತ್ರ):\n${candidateLines}\n` +
      `${
        isRainfedOrLimited
          ? `• ನೀರಿನ ಮಿತಿ ಸೂಚನೆ: ಮಳೆ ಆಧಾರಿತ ಅಥವಾ ಸೀಮಿತ ನೀರಾವರಿ ಮಾತ್ರ ಇರುವುದರಿಂದ ಹೆಚ್ಚು ನೀರು ಬೇಡುವ ಭತ್ತವನ್ನು ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಸೇರಿಸಿಲ್ಲ.\n`
          : ''
      }` +
      `${
        isStandingWater
          ? `• ನೀರು ನಿಲ್ಲುವ ಸೂಚನೆ: ಹಿಂದೆ ಹೊಲದಲ್ಲಿ ಹಲವು ದಿನ ನೀರು ನಿಂತಿದ್ದರಿಂದ ಬಸಿಗಾಲುವೆ ಸರಿಪಡಿಸದೆ ದ್ವಿದಳ ಧಾನ್ಯ ಅಥವಾ ಶೇಂಗಾ ಹಾಕಿದರೆ ಬೇರು ಕೊಳೆ ಅಪಾಯವಿರುತ್ತದೆ.\n`
          : ''
      }\n` +
      `4. ಬೆಳೆ ವೈವಿಧ್ಯೀಕರಣ ಮತ್ತು ನಷ್ಟ ತಡೆ ತಂತ್ರ:\n` +
      `• ${
        isSmallFarm
          ? 'ಸಣ್ಣ ಜಮೀನಾದರೂ ನೀರು ನಿಲ್ಲುವ ತಗ್ಗು ಭಾಗ ಮತ್ತು ಎತ್ತರದ ಭಾಗವನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ಬೆಳೆಯುವುದರಿಂದ ಒಂದೇ ಕಾರಣದಿಂದ ಸಂಪೂರ್ಣ ಬೆಳೆ ನಷ್ಟವಾಗುವುದನ್ನು ತಡೆಯಬಹುದು.'
          : 'ಪೂರ್ಣ ಹೊಲದಲ್ಲಿ ಒಂದೇ ಬೆಳೆ ಹಾಕದೆ, ಮಣ್ಣು ಮತ್ತು ನೀರಾವರಿ ಸ್ಥಿತಿಗೆ ತಕ್ಕಂತೆ ಎರಡು ಹೊಂದಿಕೊಳ್ಳುವ ಬೆಳೆಗಳಾಗಿ ವಿಭಜಿಸುವ ಬಗ್ಗೆ ಕೃಷಿ ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಚರ್ಚಿಸಿ.'
      }\n\n` +
      `5. ಭಾರಿ ಮಳೆ ಮತ್ತು ಹವಾಮಾನ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು:\n` +
      `${showPestPrecautions ? pack.pestPrecautionsBlock : ''}` +
      `• ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಹೊಲದ ಇಳಿಜಾರು ಗಮನಿಸಿ ಬಸಿಗಾಲುವೆ ಮತ್ತು ಬದುಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.\n` +
      `• ಅಧಿಕೃತ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಗಮನಿಸಿ ಮಳೆ ನಿಂತ ತಕ್ಷಣ ಹೊಲವನ್ನು ಪರಿಶೀಲಿಸಿ.\n\n` +
      `${pack.futureLossChecklistScreen(locDisplay)}` +
      `${hasInsuranceSecondary ? `\n\n${pack.insuranceSecondaryNote}` : ''}`;

    const voice =
      `${
        missingSoilOrIrr
          ? 'ಮಣ್ಣಿನ ವಿಧ ಅಥವಾ ನೀರಾವರಿ ವಿವರ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದ ಕಾರಣ ಯಾವುದೇ ಒಂದೇ ಬೆಳೆಯನ್ನು ಉತ್ತಮವೆಂದು ಹೇಳಲು ಸಾಧ್ಯವಿಲ್ಲ. ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಸಲಹೆಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬಹುದಾದ ಬೆಳೆಗಳು:'
          : 'ನಿಮ್ಮ ಹೊಲದ ಮಾಹಿತಿ ಪ್ರಕಾರ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬಹುದಾದ ಬೆಳೆಗಳು:'
      } ${cropListStr}. ಒಂದೇ ಬೆಳೆಗೆ ಸೀಮಿತವಾಗದೆ ಬೆಳೆ ವಿಭಜನೆ ಮಾಡುವುದು ಮತ್ತು ಬಸಿಗಾಲುವೆ ಸರಿಪಡಿಸುವುದು ಬಹಳ ಮುಖ್ಯ. ಪೂರ್ಣ ವಿವರಗಳು ಮತ್ತು ಮುಂದಿನ ಬೆಳೆ ಹಾನಿ ಚೆಕ್‌ಲಿಸ್ಟ್ ಪರದೆಯ ಮೇಲೆ ಇವೆ.`;

    return { screen, voice };
  }

  // Malayalam (ml)
  const candidateLines = plan.candidates
    .map((item) => `  • ${item.label}: ${item.reason}. ശ്രദ്ധിക്കേണ്ടത്: ${item.caveat}.`)
    .join('\n');

  const screen =
    `${finalIntroText}\n\n` +
    `കൃഷിയിട വിവരങ്ങൾ:\n` +
    `• ${fl.location}: ${locDisplay || 'നിങ്ങളുടെ പ്രദേശം (പ്രത്യേക താലൂക്ക് ഉറപ്പാക്കിയിട്ടില്ല)'}\n` +
    `• ${fl.irrigation}: ${irrLabel} | ${fl.soil}: ${soilLabel} | ${fl.acres}: ${acresLabel}\n` +
    `• ${fl.season}: ${seasonLabel} | ${wlLabelKey}: ${wlLabel}\n\n` +
    `1. അനിശ്ചിതത്വവും സുരക്ഷാ മുന്നറിയിപ്പുകളും:\n` +
    `${
      missingSoilOrIrr
        ? `• പ്രധാന അനിശ്ചിതത്വ മുന്നറിയിപ്പ്: മണ്ണിന്റെ തരമോ ജലസേചന സൗകര്യമോ വ്യക്തമല്ലാത്തതിനാൽ മണ്ണിൽ ഈർപ്പം നിൽക്കുന്നതും വെള്ളം ഒഴുകിപ്പോകുന്നതുമായ സ്വഭാവം കൃത്യമായി കണക്കാക്കാൻ കഴിയില്ല. പ്രാദേശിക കൃഷിഭവനിലോ കൃഷി ഓഫീസറിലോ മണ്ണ് പരിശോധന നടത്തി ഉറപ്പാക്കുന്നതുവരെ ഒരു വിളയെയും "നിങ്ങളുടെ ഭൂമിക്ക് ഏറ്റവും മികച്ചത്" എന്ന് നിർണ്ണയിക്കരുത്.\n`
        : `• പ്രാദേശിക പരിശോധന നിർബന്ധം: നിങ്ങൾ വിവരങ്ങൾ നൽകിയെങ്കിലും, പാടത്തിന്റെ ചരിവും മണ്ണിന്റെ ആഴവും കൃഷി ഓഫീസറോട് ചോദിച്ചുറപ്പാക്കിയ ശേഷമേ വിത്ത് വാങ്ങാവൂ.\n`
    }` +
    `${
      missingSeason
        ? `• വിതയ്ക്കൽ സീസൺ അനിശ്ചിതത്വം: സീസൺ ഇതുവരെ തീരുമാനിക്കാത്തതിനാൽ മഴക്കാല വിളകളും ശീതകാല വിളകളും വ്യത്യസ്തമായിരിക്കും. വിതയ്ക്കുന്നതിന് മുമ്പ് കൃഷി ഓഫീസറോട് ശരിയായ സമയം ഉറപ്പുവരുത്തുക.\n`
        : ''
    }` +
    `• ഊഹക്കണക്കുകൾ ഇല്ല: വിത്ത് ഇനങ്ങൾ, വിത്തളവ്, വളം/മരുന്ന് അളവുകൾ, പ്രതീക്ഷിക്കുന്ന വിളവ്, വിപണി വില എന്നിവ ഞങ്ങൾ ഊഹിച്ചു പറയുന്നില്ല; ലാഭത്തിന് ഉറപ്പ് നൽകുന്നില്ല.\n\n` +
    `2. പ്രാദേശിക വിളകൾ, അടിയന്തര പദ്ധതികൾ, നിലവിലെ സീസൺ വ്യത്യാസം:\n` +
    `• ഈ മേഖലയിൽ സാധാരണയായി കൃഷി ചെയ്യുന്ന വിളകൾ (എല്ലാ കൃഷിയിടങ്ങൾക്കും ഒരേപോലെ അനുയോജ്യമാകണമെന്നില്ല): ${regionalListStr}.\n` +
    `• ICAR-CRIDA / ANGRAU ചരിത്രപരമായ അടിയന്തര പദ്ധതി മാർഗ്ഗരേഖ (ഇത് മുൻകാല കാലാവസ്ഥാ വ്യതിയാനങ്ങൾക്കുള്ള സ്ഥിരമായ റഫറൻസ് മാത്രമാണ്; ഈ സീസണിലെ തത്സമയ കാലാവസ്ഥാ നിർദ്ദേശമല്ല): മഴ വൈകിയാൽ മുതിര, വൻപയർ, കൊത്തമര തുടങ്ങിയവ.\n` +
    `• നിലവിലെ സീസൺ ഉറപ്പാക്കൽ: റൈതു മിത്ര തത്സമയ IMD കാലാവസ്ഥാ പ്രവചനമോ, തത്സമയ സർവ്വകലാശാലാ ബുള്ളറ്റിനുകളോ, തത്സമയ മണ്ണ് പരിശോധനാ റിപ്പോർട്ടോ, വിപണി വിലയോ നേരിട്ട് ശേഖരിക്കുന്നില്ല. ഈ സീസണിലെ വിത്തുകൾക്കായി കൃഷിഭവൻ / കൃഷി ഓഫീസറെ സമീപിക്കുക.\n\n` +
    `3. പ്രാദേശിക പരിശോധനയോടെ പരിഗണിക്കാവുന്ന ബദൽ വിളകൾ (പ്രാഥമിക പട്ടിക മാത്രം):\n${candidateLines}\n` +
    `${
      isRainfedOrLimited
        ? `• ജലപരിമിതി കുറിപ്പ്: മഴയെ മാത്രം ആശ്രയിക്കുന്നതോ പരിമിതമായ ജലസേചനമോ ആയതിനാൽ കൂടുതൽ വെള്ളം വേണ്ട നെൽകൃഷി ഈ പട്ടികയിൽ ഉൾപ്പെടുത്തിയിട്ടില്ല.\n`
        : ''
    }` +
    `${
      isStandingWater
        ? `• വെള്ളക്കെട്ട് കുറിപ്പ്: മുമ്പ് പാടത്ത് ദിവസങ്ങളോളം വെള്ളം കെട്ടിനിന്നതിനാൽ നീർവാർച്ചാ ചാലുകൾ ശരിയാക്കാതെ പയറുവർഗ്ഗങ്ങളോ നിലക്കടലയോ നട്ടാൽ വേരുചീയൽ സാധ്യതയുണ്ട്.\n`
        : ''
    }\n` +
    `4. വിള വൈവിധ്യവൽക്കരണവും നഷ്ടസാധ്യത കുറയ്ക്കലും:\n` +
    `• ${
      isSmallFarm
        ? 'ചെറിയ കൃഷിയിടമാണെങ്കിലും വെള്ളം കെട്ടിനിൽക്കുന്ന താഴ്ന്ന ഭാഗവും ഉയർന്ന ഭാഗവും വേർതിരിച്ച് കൃഷി ചെയ്താൽ ഒറ്റയടിക്ക് മുഴുവൻ നശിക്കുന്നത് ഒഴിവാക്കാം.'
        : 'കൃഷിയിടത്തിൽ മുഴുവൻ ഒരേ വിള നടുന്നതിന് പകരം മണ്ണിനും വെള്ളത്തിനും ഇണങ്ങുന്ന രണ്ട് വിളകളായി തിരിച്ച് നടുന്നതിനെക്കുറിച്ച് കൃഷി ഓഫീസറുമായി ആലോചിക്കുക.'
    }\n\n` +
    `5. കനത്ത മഴ മുൻകരുതലുകൾ:\n` +
    `${showPestPrecautions ? pack.pestPrecautionsBlock : ''}` +
    `• വിതയ്ക്കുന്നതിന് മുമ്പ് തന്നെ കൃഷിയിടത്തിലെ നീർവാർച്ചാ ചാലുകളും വരമ്പുകളും വൃത്തിയാക്കി വയ്ക്കുക.\n` +
    `• ഔദ്യോഗിക കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ ശ്രദ്ധിക്കുകയും മഴയ്ക്ക് ശേഷം പാടം ഉടൻ പരിശോധിക്കുകയും ചെയ്യുക.\n\n` +
    `${pack.futureLossChecklistScreen(locDisplay)}` +
    `${hasInsuranceSecondary ? `\n\n${pack.insuranceSecondaryNote}` : ''}`;

  const voice =
    `${
      missingSoilOrIrr
        ? 'മണ്ണിന്റെ തരമോ ജലസേചന സൗകര്യമോ കൃത്യമായി അറിയാത്തതിനാൽ ഒരു വിളയെ മാത്രം ഏറ്റവും മികച്ചതെന്ന് പറയാൻ കഴിയില്ല. കൃഷിഭവനിൽ പരിശോധിച്ച് പരിഗണിക്കാവുന്ന വിളകൾ:'
        : 'നിങ്ങളുടെ കൃഷിയിടത്തിലെ വിവരങ്ങൾ പ്രകാരം കൃഷി ഓഫീസറുടെ ഉപദേശത്തോടെ പരിഗണിക്കാവുന്ന വിളകൾ:'
    } ${cropListStr}. ഒറ്റ വിള മാത്രം ചെയ്യാതെ വിളകൾ വേർതിരിക്കുകയും നീർവാർച്ചാ ചാലുകൾ ശരിയാക്കുകയും ചെയ്യുക. പൂർണ്ണ വിവരങ്ങളും ഭാവി വിളനാശ ചെക്ക്‌ലിസ്റ്റും സ്ക്രീനിൽ വായിക്കാം.`;

  return { screen, voice };
}

function buildFinalRecommendations(state, languageId, regionId, hasInsuranceSecondary) {
  const pack = LOCALE_PACK[languageId] || LOCALE_PACK.en;
  const plan = selectShortlistCrops(state, pack, languageId);
  const locDisplay = state.location?.displayLabel || '';
  const cropListStr = plan.candidates.map((item) => item.label).join(', ');
  const regionalListStr = plan.regionalCropLabels.join(', ');
  const isSmallFarm = /up to 1|1 ఎకరా|1 ஏக்கருக்குள்|1 ಎಕರೆ ಒಳಗೆ|1 ഏക്കറിൽ താഴെ/i.test(state.acres || '');

  const { screen, voice } = buildFinalCopyByLanguage({
    languageId,
    pack,
    locDisplay,
    state,
    plan,
    cropListStr,
    regionalListStr,
    isSmallFarm,
    hasInsuranceSecondary,
  });

  const agriLinks = (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).agri;
  const compLinks = (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).compensation;
  const planLinks = [
    ...(state.location?.isScarceRainfallBelt
      ? [
          {
            title: pack.icarLinkTitle,
            description: pack.icarLinkDesc,
            url: 'https://www.icar-crida.res.in/',
            type: 'guide',
          },
        ]
      : []),
    ...agriLinks,
    ...(hasInsuranceSecondary ? compLinks.filter((l) => l.url.includes('pmfby')) : []),
  ];

  return {
    text: formatTextInRegionalSlang(screen, languageId, regionId),
    voiceText: voice,
    speakingStyle: SPEECH_STYLES.REASSURING,
    cropLabel: pack.topicLabel,
    options: pack.completionOptions,
    links: planLinks,
    collectedSummary: {
      location: state.location?.displayLabel || '',
      district: state.location?.district || '',
      mandal: state.location?.mandal || '',
      priorLossCause: state.priorLossCause || 'unknown',
      irrigation: state.irrigation?.code === 'unknown' ? 'unknown' : state.irrigation?.label || '',
      soil: state.soil?.code === 'unknown' ? 'unknown' : state.soil?.label || '',
      acres: state.acres || '',
      season: state.season?.code === 'unknown' ? 'unknown' : state.season?.label || '',
      waterlogging: state.waterloggingHistory?.label || '',
      cropsEvaluated: cropListStr,
      uncertaintyLevel: plan.uncertaintyLevel,
    },
    isDiversificationFinal: true,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

export function buildDiversificationAndRiskTurn({
  farmerMessage,
  conversationHistory = [],
  languageId = 'en',
  regionId = 'coastal',
  secondaryIntents = [],
  locationContext = null,
}) {
  const pack = LOCALE_PACK[languageId] || LOCALE_PACK.en;
  const cleaned = (farmerMessage || '').trim();
  const formatScreen = (txt) => formatTextInRegionalSlang(txt, languageId, regionId);

  const turns = [...conversationHistory, { question: cleaned, locationContext }];
  const state = extractDiversificationState(turns, languageId, locationContext);
  const hasInsuranceSecondary =
    secondaryIntents.includes('CROP_LOSS_COMPENSATION') ||
    turns.some((t) => /(బీమా.*ఎలా|insurance.*(?:enroll|take|get)|pmfby)/i.test(t.question || ''));

  const baseSummary = {
    location: state.location?.displayLabel || '',
    district: state.location?.district || '',
    mandal: state.location?.mandal || '',
    priorLossCause: state.priorLossCause || 'unknown',
    irrigation: state.irrigation?.code === 'unknown' ? 'unknown' : state.irrigation?.label || '',
    soil: state.soil?.code === 'unknown' ? 'unknown' : state.soil?.label || '',
    acres: state.acres || '',
    season: state.season?.code === 'unknown' ? 'unknown' : state.season?.label || '',
    waterlogging: state.waterloggingHistory?.label || '',
  };

  // Post-plan option: Official websites
  if (cleaned === pack.completionOptions[1]) {
    const agriLinks = (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).agri;
    return {
      text: formatScreen(pack.officialLinksScreen),
      voiceText: pack.officialLinksVoice,
      speakingStyle: SPEECH_STYLES.INFORMATIVE,
      cropLabel: pack.topicLabel,
      options: [pack.completionOptions[0], pack.completionOptions[2]],
      links: [
        ...(state.location?.isScarceRainfallBelt
          ? [
              {
                title: pack.icarLinkTitle,
                description: pack.icarLinkDesc,
                url: 'https://www.icar-crida.res.in/',
                type: 'guide',
              },
            ]
          : []),
        ...agriLinks,
      ],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Post-plan option: Ask another question
  if (cleaned === pack.completionOptions[2]) {
    return {
      text: formatScreen(pack.askAnotherPrompt),
      voiceText: pack.askAnotherPrompt,
      speakingStyle: SPEECH_STYLES.FRIENDLY,
      cropLabel: pack.topicLabel,
      options: [pack.completionOptions[0], pack.completionOptions[1]],
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Standalone or post-plan action checklist for future crop loss
  if (
    cleaned === pack.completionOptions[0] ||
    (FUTURE_LOSS_ONLY_CUE.test(cleaned) && !ASKING_WHICH_CROP_CUE.test(cleaned))
  ) {
    const locDisplay = state.location?.displayLabel || '';
    const pmfbyLinks = (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).compensation.filter((l) =>
      l.url.includes('pmfby')
    );
    return {
      text: formatScreen(pack.futureLossChecklistScreen(locDisplay)),
      voiceText: pack.futureLossChecklistVoice,
      speakingStyle: SPEECH_STYLES.CAUTIOUS,
      cropLabel: pack.topicLabel,
      options: pack.completionOptions.slice(1),
      links: [
        ...pmfbyLinks,
        ...(OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).agri,
      ],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // If user selected "Specify another mandal or village" after bare Anantapur
  if (state.location?.needsManualLocationAfterClarify) {
    return {
      text: formatScreen(pack.askLocationPrompt),
      voiceText: pack.askLocationPrompt,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: pack.topicLabel,
      options: [],
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Bare "Anantapur" without mandal/district/region qualifier requires clarification
  if (state.location?.isAnantapurAmbiguous) {
    return {
      text: formatScreen(pack.askClarifyAnantapurScreen),
      voiceText: pack.askClarifyAnantapurVoice,
      speakingStyle: SPEECH_STYLES.EMPATHETIC,
      cropLabel: pack.topicLabel,
      options: getAnantapurClarificationOptions(languageId),
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Step 1: Irrigation availability
  if (!state.irrigation) {
    const firstTurn = turns.length <= 1;
    const step1Voice = pack.step1FirstVoice({
      locText: state.location?.displayLabel || '',
      isSriSathyaSai: state.location?.district === 'Sri Sathya Sai',
    });
    const screen = firstTurn
      ? pack.step1FirstScreen({
          locText: state.location?.displayLabel || '',
          previousWasPaddy: Boolean(state.previousCrop),
          isAnantapurBelt: state.location?.isScarceRainfallBelt,
          isSriSathyaSai: state.location?.district === 'Sri Sathya Sai',
          priorLossCause: state.priorLossCause || 'unknown',
        })
      : step1Voice;

    return {
      text: formatScreen(screen),
      voiceText: step1Voice,
      speakingStyle: SPEECH_STYLES.EMPATHETIC,
      cropLabel: pack.topicLabel,
      options: pack.irrigationOptions,
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Step 2: Soil type
  if (!state.soil) {
    const msg = pack.askSoilPrompt(state.irrigation.label);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: pack.topicLabel,
      options: pack.soilOptions,
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Step 3: Farm size in acres
  if (!state.acres) {
    const msg = pack.askAcresPrompt(state.soil.code === 'unknown' ? 'unknown' : state.soil.label);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: pack.topicLabel,
      options: pack.acresOptions,
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Step 4: Sowing season / month
  if (!state.season) {
    const msg = pack.askSeasonPrompt(state.acres === 'unknown' ? pack.notProvidedLabel : state.acres);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: pack.topicLabel,
      options: pack.seasonOptions,
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Step 5: Cause-aware field risk / drainage history (never assumes heavy rain if farmer reported pests/insects)
  if (!state.waterloggingHistory) {
    const seasonArg = state.season.code === 'unknown' ? 'unknown' : state.season.label;
    let msg;
    let step5Options = pack.waterloggingOptions;
    if (state.priorLossCause === 'pest' && pack.askPestAndDrainagePrompt && pack.pestAndDrainageOptions) {
      msg = pack.askPestAndDrainagePrompt(seasonArg);
      step5Options = pack.pestAndDrainageOptions;
    } else if (state.priorLossCause === 'rain') {
      msg = pack.askWaterloggingPrompt(seasonArg);
    } else if (pack.askFieldDrainageNeutralPrompt) {
      msg = pack.askFieldDrainageNeutralPrompt(seasonArg);
    } else {
      msg = pack.askWaterloggingPrompt(seasonArg);
    }
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: pack.topicLabel,
      options: step5Options,
      links: [],
      collectedSummary: baseSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Final Recommendation: 5-language full tailored safety + seasonal plan
  return buildFinalRecommendations(state, languageId, regionId, hasInsuranceSecondary);
}

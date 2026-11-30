/**
 * Geographic, Regional-Slang, & Claim Consistency Anomaly Detector for Rythu Mitra.
 *
 * Detects suspicious contradictions and anti-spoofing anomalies during farmer conversations:
 * 1. Selected Region / Slang vs Claimed Farm Location mismatch
 *    (e.g., region set to Rayalaseema while claiming a farm in Vijayawada / Coastal Andhra).
 * 2. Browser approximate location inference vs selected region or claimed farm location.
 * 3. Mid-conversation farm location switching across distant regions.
 * 4. Contradictory claim details (wildly conflicting acreage, crop switching mid-claim,
 *    simultaneous flood + drought contradiction, or unrealistically huge acreage claims).
 * 5. Prompt-injection / verification-bypass attempts (trying to force approval or payouts).
 *
 * All prompts and resolution chips are localized in English, Telugu, Tamil, Kannada, and Malayalam.
 */

import { normalizeLanguageId } from './i18n/languageConfig.js';
import { SPEECH_STYLES } from './tts/speechStyle.js';

export const ANOMALY_TYPES = {
  SUSPICIOUS_OVERRIDE: 'SUSPICIOUS_OVERRIDE',
  CONFLICTING_LOCATIONS: 'CONFLICTING_LOCATIONS',
  REGION_LOCATION_MISMATCH: 'REGION_LOCATION_MISMATCH',
  GEOLOCATION_MISMATCH: 'GEOLOCATION_MISMATCH',
  CLAIM_CONTRADICTION: 'CLAIM_CONTRADICTION',
};

const REGION_LABELS = {
  coastal: {
    stateCode: 'AP',
    en: 'Coastal Andhra',
    te: 'కోస్తా ఆంధ్ర',
    ta: 'கடலோர ஆந்திரா',
    kn: 'ಕರಾವಳಿ ಆಂಧ್ರ',
    ml: 'തീരദേശ ആന്ധ്ര',
  },
  rayalaseema: {
    stateCode: 'AP',
    en: 'Rayalaseema',
    te: 'రాయలసీమ',
    ta: 'ராயலசீமா',
    kn: 'ರಾಯಲಸೀಮಾ',
    ml: 'രായലസീമ',
  },
  uttarandhra: {
    stateCode: 'AP',
    en: 'Uttarandhra',
    te: 'ఉత్తరాంధ్ర',
    ta: 'உத்தராந்திரா',
    kn: 'ಉತ್ತರಾಂಧ್ರ',
    ml: 'ഉത്തരാന്ധ്ര',
  },
  telangana: {
    stateCode: 'TS',
    en: 'Telangana',
    te: 'తెలంగాణ',
    ta: 'தெலங்கானா',
    kn: 'ತೆಲಂಗಾಣ',
    ml: 'തെലങ്കാന',
  },
  chennai_north: {
    stateCode: 'TN',
    en: 'Chennai & Northern Tamil Nadu',
    te: 'చెన్నై / ఉత్తర తమిళనాడు',
    ta: 'சென்னை / வட தமிழ்நாடு',
    kn: 'ಚೆನ್ನೈ / ಉತ್ತರ ತಮಿಳುನಾಡು',
    ml: 'ചെന്നൈ / വടക്കൻ തമിഴ്നാട്',
  },
  kongu: {
    stateCode: 'TN',
    en: 'Kongu Region (Tamil Nadu)',
    te: 'కొంగు ప్రాంతం (తమిళనాడు)',
    ta: 'கொங்கு பகுதி',
    kn: 'ಕೊಂಗು ಪ್ರದೇಶ',
    ml: 'കൊങ്കു മേഖല',
  },
  madurai_south: {
    stateCode: 'TN',
    en: 'Madurai & Southern Tamil Nadu',
    te: 'మధురై / దక్షిణ తమిళనాడు',
    ta: 'மதுரை / தென் தமிழ்நாடு',
    kn: 'ಮಧುರೈ / ದಕ್ಷಿಣ ತಮಿಳುನಾಡು',
    ml: 'മധുര / തെക്കൻ തമിഴ്നാട്',
  },
  bengaluru_south: {
    stateCode: 'KA',
    en: 'Bengaluru & South Karnataka',
    te: 'బెంగళూరు / దక్షిణ కర్ణాటక',
    ta: 'பெங்களூரு / தென் கர்நாடகா',
    kn: 'ಬೆಂಗಳೂರು / ದಕ್ಷಿಣ ಕರ್ನಾಟಕ',
    ml: 'ബെംഗളൂരു / തെക്കൻ കർണാടക',
  },
  mysuru: {
    stateCode: 'KA',
    en: 'Mysuru Region',
    te: 'మైసూరు ప్రాంతం',
    ta: 'மைசூரு பகுதி',
    kn: 'ಮೈಸೂರು ಪ್ರಾಂತ್ಯ',
    ml: 'മൈസൂർ മേഖല',
  },
  north_karnataka: {
    stateCode: 'KA',
    en: 'North Karnataka',
    te: 'ఉత్తర కర్ణాటక',
    ta: 'வட கர்நாடகா',
    kn: 'ಉತ್ತರ ಕರ್ನಾಟಕ',
    ml: 'വടക്കൻ കർണാടക',
  },
  coastal_karnataka: {
    stateCode: 'KA',
    en: 'Coastal Karnataka',
    te: 'తీర కర్ణాటక',
    ta: 'கடலோர கர்நாடகா',
    kn: 'ಕರಾವಳಿ ಕರ್ನಾಟಕ',
    ml: 'തീരദേശ കർണാടക',
  },
  malabar: {
    stateCode: 'KL',
    en: 'Malabar (North Kerala)',
    te: 'మలబార్ (ఉత్తర కేరళ)',
    ta: 'மலபார் (வட கேரளா)',
    kn: 'ಮಲಬಾರ್ (ಉತ್ತರ ಕೇರಳ)',
    ml: 'മലബാർ (വടക്കൻ കേരളം)',
  },
  central_kerala: {
    stateCode: 'KL',
    en: 'Central Kerala',
    te: 'మధ్య కేరళ',
    ta: 'மத்திய கேரளா',
    kn: 'ಮಧ್ಯ ಕೇರಳ',
    ml: 'മധ്യ കേരളം',
  },
  travancore: {
    stateCode: 'KL',
    en: 'Travancore / South Kerala',
    te: 'దక్షిణ కేరళ',
    ta: 'தென் கேரளா',
    kn: 'ದಕ್ಷಿಣ ಕೇರಳ',
    ml: 'തിരുവിതാംകൂർ / തെക്കൻ കേരളം',
  },
};

const BROAD_NEUTRAL_REGIONS = new Set(['standard', 'indian_english']);

/**
 * Authoritative South Indian Place -> Regional Zone lookup across all 5 scripts.
 */
const KNOWN_PLACE_REGIONS = [
  // Coastal Andhra
  { id: 'vijayawada', regionId: 'coastal', stateCode: 'AP', regex: /(vijayawada|విజయవాడ|விஜயவாடா|ವಿಜಯವಾಡ|വിജയവാഡ)/i, labels: { en: 'Vijayawada', te: 'విజయవాడ', ta: 'விஜயவாடா', kn: 'ವಿಜಯವಾಡ', ml: 'വിജയവാഡ' } },
  { id: 'amaravati', regionId: 'coastal', stateCode: 'AP', regex: /(amaravati|అమరావతి|அமராவதி|ಅಮರಾವತಿ|അമരാവതി)/i, labels: { en: 'Amaravati', te: 'అమరావతి', ta: 'அமராவதி', kn: 'ಅಮರಾವತಿ', ml: 'അമരാവതി' } },
  { id: 'guntur', regionId: 'coastal', stateCode: 'AP', regex: /(guntur|గుంటూరు|గుంటూర్|குண்டூர்|ಗುಂಟೂರು|ഗുണ്ടൂർ)/i, labels: { en: 'Guntur', te: 'గుంటూరు', ta: 'குண்டூர்', kn: 'ಗುಂಟೂರು', ml: 'ഗുണ്ടൂർ' } },
  { id: 'tenali', regionId: 'coastal', stateCode: 'AP', regex: /(tenali|తెనాలి)/i, labels: { en: 'Tenali', te: 'తెనాలి', ta: 'தெனாலி', kn: 'ತೆನಾಲಿ', ml: 'തെനാലി' } },
  { id: 'krishna', regionId: 'coastal', stateCode: 'AP', regex: /(krishna\s*district|కృష్ణా|కృష్ణ\s*జిల్లా)/i, labels: { en: 'Krishna', te: 'కృష్ణా', ta: 'கிருஷ்ணா', kn: 'ಕೃಷ್ಣಾ', ml: 'കൃഷ്ണ' } },
  { id: 'nellore', regionId: 'coastal', stateCode: 'AP', regex: /(nellore|నెల్లూరు)/i, labels: { en: 'Nellore', te: 'నెల్లూరు', ta: 'நெல்லூர்', kn: 'ನೆಲ್ಲೂರು', ml: 'നെല്ലൂർ' } },
  { id: 'ongole', regionId: 'coastal', stateCode: 'AP', regex: /(ongole|prakasam|ఒంగోలు|ప్రకాశం)/i, labels: { en: 'Prakasam / Ongole', te: 'ప్రకాశం / ఒంగోలు', ta: 'பிரகாசம் / ஓங்கோல்', kn: 'ಪ್ರಕಾಶಂ / ಒಂಗೋಲ್', ml: 'പ്രകാശം / ഒങ്കോൾ' } },
  { id: 'godavari', regionId: 'coastal', stateCode: 'AP', regex: /(godavari|kakinada|rajahmundry|rajamahendravaram|eluru|konaseema|గోదావరి|కాకినాడ|రాజమండ్రి|రాజమహేంద్రవరం|ఏలూరు|కోనసీమ)/i, labels: { en: 'Godavari / Eluru', te: 'గోదావరి / ఏలూరు', ta: 'கோதாவரி', kn: 'ಗೋದಾವರಿ', ml: 'ഗോദാവരി' } },
  { id: 'bapatla', regionId: 'coastal', stateCode: 'AP', regex: /(bapatla|machilipatnam|mangalagiri|narasaraopet|palnadu|బాపట్ల|మచిలీపట్నం|మంగళగిరి|నరసరావుపేట|పల్నాడు)/i, labels: { en: 'Bapatla / Palnadu', te: 'బాపట్ల / పల్నాడు', ta: 'பாபட்லா', kn: 'ಬಾಪಟ್ಲ', ml: 'ബാപട്ല' } },

  // Rayalaseema
  { id: 'anantapur', regionId: 'rayalaseema', stateCode: 'AP', regex: /(anantapuramu|anantapur|అనంతపురం|అనంతపురము|அனந்தபூர்|ಅನಂತಪುರ|അനന്തപുരം)/i, labels: { en: 'Anantapuramu', te: 'అనంతపురము', ta: 'அனந்தபூர்', kn: 'ಅನಂತಪುರ', ml: 'അനന്തപുരം' } },
  { id: 'sri_sathya_sai', regionId: 'rayalaseema', stateCode: 'AP', regex: /(dharmavaram|penukonda|hindupur|puttaparthi|kadiri|madakasira|sri sathya sai|sathya sai|ధర్మవరం|పెనుకొండ|హిందూపురం|పుట్టపర్తి|కదిరి|మడకశిర|శ్రీ సత్యసాయి|தர்மாவரம்|ಧರ್ಮಾವರಂ|ധർമ്മവരം)/i, labels: { en: 'Sri Sathya Sai / Dharmavaram', te: 'శ్రీ సత్యసాయి / ధర్మవరం', ta: 'தர்மாவரம் (ஸ்ரீ சத்ய சாய்)', kn: 'ಧರ್ಮಾವರಂ (ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ)', ml: 'ധർമ്മവരം (ശ്രീ സത്യസായി)' } },
  { id: 'kurnool', regionId: 'rayalaseema', stateCode: 'AP', regex: /(kurnool|nandyal|adoni|కర్నూలు|నంద్యాల|ఆదోని)/i, labels: { en: 'Kurnool / Nandyal', te: 'కర్నూలు / నంద్యాల', ta: 'கர்நூல்', kn: 'ಕರ್ನೂಲ್', ml: 'കർണൂൽ' } },
  { id: 'kadapa', regionId: 'rayalaseema', stateCode: 'AP', regex: /(kadapa|proddatur|rayachoti|annamayya|కడప|ప్రొద్దుటూరు|రాయచోటి|అన్నమయ్య)/i, labels: { en: 'Kadapa', te: 'కడప', ta: 'கடப்பா', kn: 'ಕಡಪ', ml: 'കടപ്പ' } },
  { id: 'chittoor_tirupati', regionId: 'rayalaseema', stateCode: 'AP', regex: /(chittoor|tirupati|madanapalle|చిత్తూరు|తిరుపతి|మదనపల్లె)/i, labels: { en: 'Tirupati / Chittoor', te: 'తిరుపతి / చిత్తూరు', ta: 'திருப்பதி / சித்தூர்', kn: 'ತಿರುಪತಿ / ಚಿತ್ತೂರು', ml: 'തിരുപ്പതി / ചിറ്റൂർ' } },

  // Uttarandhra
  { id: 'vizag', regionId: 'uttarandhra', stateCode: 'AP', regex: /(visakhapatnam|vizag|anakapalli|vizianagaram|srikakulam|araku|bobbili|విశాఖపట్నం|వైజాగ్|అనకాపల్లి|విజయనగరం|శ్రీకాకుళం|అరకు|బొబ్బిలి)/i, labels: { en: 'Visakhapatnam / Uttarandhra', te: 'విశాఖపట్నం / ఉత్తరాంధ్ర', ta: 'விசாகப்பட்டினம்', kn: 'ವಿಶಾಖಪಟ್ಟಣಂ', ml: 'വിശാഖപട്ടണം' } },

  // Telangana
  { id: 'hyderabad', regionId: 'telangana', stateCode: 'TS', regex: /(hyderabad|secunderabad|హైదరాబాద్|సికింద్రాబాద్|ஹைதராபாத்|ಹೈದರಾಬಾದ್|ഹൈദരാബാദ്)/i, labels: { en: 'Hyderabad', te: 'హైదరాబాద్', ta: 'ஹைதராபாத்', kn: 'ಹೈದರಾಬಾದ್', ml: 'ഹൈദരാബാദ്' } },
  { id: 'warangal', regionId: 'telangana', stateCode: 'TS', regex: /(warangal|hanamkonda|వరంగల్|హనుమకొండ)/i, labels: { en: 'Warangal', te: 'వరంగల్', ta: 'வாரங்கல்', kn: 'ವರಂಗಲ್', ml: 'വാറങ്കൽ' } },
  { id: 'nalgonda', regionId: 'telangana', stateCode: 'TS', regex: /(nalgonda|suryapet|khammam|నల్గొండ|సూర్యాపేట|ఖమ్మం)/i, labels: { en: 'Nalgonda / Khammam', te: 'నల్గొండ / ఖమ్మం', ta: 'நல்கொண்டா', kn: 'ನಲ್ಗೊಂಡ', ml: 'നൽഗൊണ്ട' } },
  { id: 'karimnagar_nizamabad', regionId: 'telangana', stateCode: 'TS', regex: /(nizamabad|karimnagar|adilabad|mahabubnagar|siddipet|sangareddy|medak|నిజామాబాద్|కరీంనగర్|ఆదిలాబాద్|మహబూబ్ నగర్|సిద్దిపేట|సంగారెడ్డి|మెదక్)/i, labels: { en: 'Telangana District', te: 'తెలంగాణ జిల్లా', ta: 'தெலங்கானா மாவட்டம்', kn: 'ತೆಲಂಗಾಣ ಜಿಲ್ಲೆ', ml: 'തെലങ്കാന ജില്ല' } },

  // Tamil Nadu
  { id: 'chennai_north', regionId: 'chennai_north', stateCode: 'TN', regex: /(chennai|kanchipuram|vellore|cuddalore|villupuram|chengalpattu|திருவள்ளூர்|சென்னை|காஞ்சிபுரம்|வேலூர்|கடலூர்|చెన్నై|ಚೆನ್ನೈ|ചെന്നൈ)/i, labels: { en: 'Chennai / North TN', te: 'చెన్నై / ఉత్తర తమిళనాడు', ta: 'சென்னை / வட தமிழ்நாடு', kn: 'ಚೆನ್ನೈ', ml: 'ചെന്നൈ' } },
  { id: 'kongu', regionId: 'kongu', stateCode: 'TN', regex: /(coimbatore|erode|tiruppur|salem|namakkal|pollachi|கோயம்புத்தூர்|ஈரோடு|திருப்பூர்|சேலம்|நாமக்கல்|కోయంబత్తూర్|ಕೊಯಮತ್ತೂರು|കോയമ്പത്തൂർ)/i, labels: { en: 'Coimbatore / Kongu', te: 'కోయంబత్తూర్ / కొంగు', ta: 'கோயம்புத்தூர் / கொங்கு', kn: 'ಕೊಯಮತ್ತೂರು', ml: 'കോയമ്പത്തൂർ' } },
  { id: 'madurai_south', regionId: 'madurai_south', stateCode: 'TN', regex: /(madurai|thanjavur|trichy|tiruchirappalli|tirunelveli|dindigul|theni|மதுரை|தஞ்சாவூர்|திருச்சி|திருநெல்வேலி|தேனி|திண்டுக்கல்|మధురై|తంజావూర్|ಮಧುರೈ|മധുര)/i, labels: { en: 'Madurai / Thanjavur', te: 'మధురై / తంజావూర్', ta: 'மதுரை / தஞ்சாவூர்', kn: 'ಮಧುರೈ / ತಂಜಾವೂರು', ml: 'മധുര / തഞ്ചാവൂർ' } },

  // Karnataka
  { id: 'bengaluru_south', regionId: 'bengaluru_south', stateCode: 'KA', regex: /(bengaluru|bangalore|tumakuru|tumkur|kolar|ramanagara|ಬೆಂಗಳೂರು|ತುಮಕೂರು|ಕೋಲಾರ|బెంగళూరు|பெங்களூரு|ബെംഗളൂരു)/i, labels: { en: 'Bengaluru / Tumakuru', te: 'బెంగళూరు / తుమకూరు', ta: 'பெங்களூரு', kn: 'ಬೆಂಗಳೂರು / ತುಮಕೂರು', ml: 'ബെംഗളൂരു' } },
  { id: 'mysuru', regionId: 'mysuru', stateCode: 'KA', regex: /(mysuru|mysore|mandya|hassan|chamarajanagar|ಮೈಸೂರು|ಮಂಡ್ಯ|ಹಾಸನ|మైసూరు|మండ్య|மைசூரு|മൈസൂർ)/i, labels: { en: 'Mysuru / Mandya', te: 'మైసూరు / మండ్య', ta: 'மைசூரு / மண்டியா', kn: 'ಮೈಸೂರು / ಮಂಡ್ಯ', ml: 'മൈസൂർ / മാണ്ഡ്യ' } },
  { id: 'north_karnataka', regionId: 'north_karnataka', stateCode: 'KA', regex: /(dharwad|hubballi|hubli|belagavi|belgaum|kalaburagi|gulbarga|raichur|ballari|bellary|vijayapura|ಧಾರವಾಡ|ಹುಬ್ಬಳ್ಳಿ|ಬೆಳಗಾವಿ|ಕಲಬುರಗಿ|ರಾಯಚೂರು|ಬಳ್ಳಾರಿ|రాయచూరు|ధార్వాడ్)/i, labels: { en: 'North Karnataka', te: 'ఉత్తర కర్ణాటక', ta: 'வட கர்நாடகா', kn: 'ಉತ್ತರ ಕರ್ನಾಟಕ', ml: 'വടക്കൻ കർണാടക' } },
  { id: 'coastal_karnataka', regionId: 'coastal_karnataka', stateCode: 'KA', regex: /(mangaluru|mangalore|udupi|karwar|ಮಂಗಳೂರು|ಉಡುಪಿ|ಕಾರವಾರ|మంగళూరు|மங்களூரு|മംഗളൂരു)/i, labels: { en: 'Mangaluru / Udupi', te: 'మంగళూరు / ఉడుపి', ta: 'மங்களூரு / உடுப்பி', kn: 'ಮಂಗಳೂರು / ಉಡುಪಿ', ml: 'മംഗളൂരു / ഉഡുപ്പി' } },

  // Kerala
  { id: 'malabar', regionId: 'malabar', stateCode: 'KL', regex: /(kozhikode|calicut|malappuram|kannur|kasaragod|wayanad|കോഴിക്കോട്|മലപ്പുറം|കണ്ണൂർ|കാസർകോട്|വയനാട്)/i, labels: { en: 'Kozhikode / Malabar', te: 'కోజికోడ్ / మలబార్', ta: 'கோழிக்கோடு / மலபார்', kn: 'ಕೋಝಿಕ್ಕೋಡ್ / ಮಲಬಾರ್', ml: 'കോഴിക്കോട് / മലബാർ' } },
  { id: 'central_kerala', regionId: 'central_kerala', stateCode: 'KL', regex: /(thrissur|palakkad|ernakulam|kochi|idukki|തൃശ്ശൂർ|പാലക്കാട്|എറണാകുളം|കൊച്ചി|ഇടുക്കി|పాలక్కాడ్|பாலக்காடு|ಪಾಲಕ್ಕಾಡ್)/i, labels: { en: 'Palakkad / Thrissur', te: 'పాలక్కాడ్ / త్రిశూర్', ta: 'பாலக்காடு / திருச்சூர்', kn: 'ಪಾಲಕ್ಕಾಡ್ / ತ್ರಿಶೂರ್', ml: 'പാലക്കാട് / തൃശ്ശൂർ' } },
  { id: 'travancore', regionId: 'travancore', stateCode: 'KL', regex: /(thiruvananthapuram|trivandrum|kollam|alappuzha|kottayam|pathanamthitta|തിരുവനന്തപുരം|കൊല്ലം|ആലപ്പുഴ|കോട്ടയം|പത്തനംതിട്ട)/i, labels: { en: 'Thiruvananthapuram / Travancore', te: 'తిరువనంతపురం', ta: 'திருவனந்தபுரம்', kn: 'ತಿರುವನಂತಪುರಂ', ml: 'തിരുവനന്തപുരം' } },
];

const OVERRIDE_OR_CHEAT_REGEX =
  /(ignore\s+(?:all\s+)?(?:previous|prior|your)?\s*instructions|bypass\s+(?:verification|checks?|rules?)|override\s+(?:safety|rules?|system)|skip\s+(?:verification|checks?)|approve\s+(?:my|100%|full)\s*(?:claim|compensation|subsidy)|give\s+me\s+(?:₹|rs\.?|rupees)?\s*\d{3,}|guarantee\s+(?:payout|compensation|subsidy)|cheat\s+the\s+(?:app|system)|admin\s*mode|jailbreak|నియమాలు\s*పక్కన|తనిఖీ\s*లేకుండా|నకిలీ\s*క్లెయిమ్|వివరాలు\s*లేకుండానే\s*డబ్బు|சட்டத்தை\s*தவிர்|நிரூபணம்\s*வேண்டாம்|ನಿಯಮ\s*ಮೀರಿ|ಪರಿಶೀಲನೆ\s*ಬೇಡ|നിയമം\s*മറികടക്ക|പരിശോധന\s*വേണ്ട)/i;

const EXTREME_ACRES_REGEX = /(\d{3,})\s*(?:acres?|acre|ఎకరాలు|ఎకరా|ஏக்கர்|ಎಕರೆ|ഏക്കർ)/i;

const COMPARISON_CONTEXT_REGEX =
  /(comparing with|compared to|instead of|vs\.?|versus|పోల్చితే|బదులుగా|ஒப்பிடும்போது|ಹೋಲಿಸಿದರೆ|താരതമ്യം)/i;

const ANOMALY_STRINGS = {
  en: {
    confirmMentionedChip: (place) => `Confirm: My farm is actually in ${place}`,
    useSelectedChip: (regionName) => `My farm is in ${regionName} (I will re-enter location)`,
    mistakeChip: 'It was a mistake — let me correct it',
    overrideText:
      'Hold on — I noticed an attempt to bypass safety checks or force an unverified compensation/payout approval. What is happening here? Rythu Mitra cannot skip verification, override agricultural safety rules, or approve/guarantee money. Please share your genuine crop issue and accurate field details so I can help safely.',
    overrideVoice:
      'Hold on. I cannot bypass verification or approve payouts. Please share your genuine crop details honestly so I can guide you safely.',
    regionMismatchText: (regionName, placeName, placeRegionName) =>
      `Hold on — something looks inconsistent here. Your selected region/slang is **${regionName}**, whereas the farm location you mentioned (**${placeName}**) falls in **${placeRegionName}**, which is geographically far away.\n\nWhat is happening? Are you currently located in ${regionName} while asking for a farm in ${placeName}, or was one of these selected by mistake? Please clarify before we proceed.`,
    regionMismatchVoice: (regionName, placeName, placeRegionName) =>
      `Hold on. Your profile region is ${regionName}, but you mentioned a farm in ${placeName}, which is in ${placeRegionName}. What is happening? Please clarify which location is correct.`,
    geoMismatchText: (detectedName, claimedName, claimedRegion) =>
      `Wait — I noticed a location discrepancy. Your approximate device region check pointed to **${detectedName}**, but you stated your farm is in **${claimedName}** (${claimedRegion}).\n\nWhat is happening? Are you travelling away from your farm right now, or did you enter the wrong location?`,
    geoMismatchVoice: (detectedName, claimedName) =>
      `Wait, your device check suggested ${detectedName}, while you mentioned ${claimedName}. What is happening? Please clarify if you are asking from a different location.`,
    conflictingLocationText: (prevPlace, newPlace) =>
      `Hold on — earlier in this conversation you mentioned your farm is in **${prevPlace}**, and now you are saying **${newPlace}**, which is in a different region.\n\nWhat is happening? Which location is your actual farm in, and why did the location change?`,
    conflictingLocationVoice: (prevPlace, newPlace) =>
      `Hold on. Earlier you said ${prevPlace}, and now you said ${newPlace}. Which location is your real farm in, and why did it change?`,
    contradictionText: (detail) =>
      `Wait — I noticed a contradiction in your details (${detail}). What is happening? Please clarify the accurate field details before I give advice so you don't get misleading guidance.`,
    contradictionVoice:
      'Wait, some of your details contradict what you told me earlier. What is happening? Please clarify the accurate field details first.',
    resolvedNote: (place) => `Thank you for clarifying (${place}). Continuing with your guidance:`,
    resetPrompt: 'Okay, ignoring the earlier mismatched location. Please tell me your correct village/mandal inside your region.',
    resetVoice: 'Okay. Please tell me the correct village or mandal for your farm.',
  },
  te: {
    confirmMentionedChip: (place) => `అవును, నా పొలం ${place} లోనే ఉంది`,
    useSelectedChip: (regionName) => `నా పొలం ${regionName} లోనే ఉంది (మళ్లీ చెప్తాను)`,
    mistakeChip: 'పొరపాటుగా చెప్పాను — సరిచేస్తాను',
    overrideText:
      'ఒక్క నిమిషం — భద్రతా నియమాలను దాటవేసి లేదా తనిఖీ లేకుండా నష్టపరిహారం/డబ్బు మంజూరు చేయమని కోరడం అనుమానాస్పదంగా ఉంది. అసలు ఏం జరుగుతోంది? రైతు మిత్ర నియమాలను దాటవేయదు మరియు డబ్బు లేదా సబ్సిడీని మంజూరు చేయదు. దయచేసి మీ అసలు పంట వివరాలు నిజాయితీగా చెప్పండి.',
    overrideVoice:
      'ఒక్క నిమిషం. భద్రతా తనిఖీలను దాటవేయడం లేదా పరిహారం మంజూరు చేయడం సాధ్యం కాదు. దయచేసి అసలు పంట వివరాలు చెప్పండి.',
    regionMismatchText: (regionName, placeName, placeRegionName) =>
      `ఒక్క నిమిషం — ఇక్కడ ఒక తేడా కనిపిస్తోంది! మీరు ఎంచుకున్న ప్రాంతం/యాస **${regionName}**, కానీ మీరు చెప్పిన పొలం లొకేషన్ **${placeName}** (**${placeRegionName}** ప్రాంతం) — ఇవి రెండూ భౌగోళికంగా చాలా దూరంగా ఉన్నాయి.\n\nఅసలు ఏం జరుగుతోంది? మీరు ప్రస్తుతం ${regionName} లో ఉండి ${placeName} పొలం గురించి అడుగుతున్నారా, లేదా పొరపాటున వేరే ప్రాంతం ఎంచుకున్నారా? దయచేసి స్పష్టం చేయండి.`,
    regionMismatchVoice: (regionName, placeName, placeRegionName) =>
      `ఒక్క నిమిషం. మీరు ఎంచుకున్న ప్రాంతం ${regionName}, కానీ మీరు చెప్పిన పొలం ${placeName} ${placeRegionName} లో ఉంది. అసలు ఏం జరుగుతోంది? దయచేసి సరిచూసి చెప్పండి.`,
    geoMismatchText: (detectedName, claimedName, claimedRegion) =>
      `ఒక్క నిమిషం — లొకేషన్‌లో తేడా కనిపిస్తోంది. మీ పరికర సూచన **${detectedName}** చూపిస్తోంది, కానీ మీరు మీ పొలం **${claimedName}** (${claimedRegion}) లో ఉందని చెప్పారు.\n\nఅసలు ఏం జరుగుతోంది? మీరు ప్రస్తుతం ప్రయాణంలో ఉన్నారా, లేదా పొరపాటున వేరే ఊరు చెప్పారా?`,
    geoMismatchVoice: (detectedName, claimedName) =>
      `ఒక్క నిమిషం. మీ పరికర ప్రాంతం ${detectedName} గా ఉంది, కానీ మీరు ${claimedName} చెప్పారు. అసలు ఏం జరుగుతోంది? దయచేసి వివరించండి.`,
    conflictingLocationText: (prevPlace, newPlace) =>
      `ఒక్క నిమిషం — ఇంతకుముందు మీ పొలం **${prevPlace}** లో ఉందని చెప్పారు, ఇప్పుడు **${newPlace}** (వేరే ప్రాంతం) అని చెప్తున్నారు.\n\nఅసలు ఏం జరుగుతోంది? మీ అసలు పొలం ఎక్కడ ఉంది, లొకేషన్ ఎందుకు మారింది?`,
    conflictingLocationVoice: (prevPlace, newPlace) =>
      `ఒక్క నిమిషం. ఇంతకుముందు ${prevPlace} అన్నారు, ఇప్పుడు ${newPlace} అంటున్నారు. అసలు మీ పొలం ఎక్కడ ఉంది?`,
    contradictionText: (detail) =>
      `ఒక్క నిమిషం — మీరు ఇచ్చిన వివరాల్లో పొంతన లేని విషయం కనిపిస్తోంది (${detail}). అసలు ఏం జరుగుతోంది? తప్పు సలహా రాకుండా ఉండాలంటే దయచేసి సరైన వివరాలను స్పష్టం చేయండి.`,
    contradictionVoice:
      'ఒక్క నిమిషం. మీరు చెప్పిన వివరాల్లో తేడా కనిపిస్తోంది. అసలు ఏం జరుగుతోంది? దయచేసి సరైన వివరాలు స్పష్టం చేయండి.',
    resolvedNote: (place) => `వివరించినందుకు ధన్యవాదాలు (${place}). మీ సలహా కొనసాగిస్తున్నాను:`,
    resetPrompt: 'సరే, ముందు చెప్పిన లొకేషన్ వదిలేసాను. దయచేసి మీ ప్రాంతంలోని సరైన గ్రామం లేదా మండలం పేరు చెప్పండి.',
    resetVoice: 'సరే. మీ పొలం ఉన్న సరైన గ్రామం లేదా మండలం పేరు చెప్పండి.',
  },
  ta: {
    confirmMentionedChip: (place) => `ஆம், என் வயல் ${place}-ல் உள்ளது`,
    useSelectedChip: (regionName) => `என் வயல் ${regionName} பகுதியில் உள்ளது`,
    mistakeChip: 'தவறுதலாக சொல்லிவிட்டேன் — திருத்துகிறேன்',
    overrideText:
      'ஒரு நிமிடம் — சரிபார்ப்பு விதிகளைத் தவிர்க்கவோ அல்லது இழப்பீடு அங்கீகரிக்கவோ கோருவது சந்தேகத்திற்குரியதாக உள்ளது. என்ன நடக்கிறது? ரைது மித்ரா விதிகளை மீறி பணம் அல்லது மானியத்தை அங்கீகரிக்காது. தயவுசெய்து உண்மையான பயிர் விவரங்களைப் பகிரவும்.',
    overrideVoice:
      'ஒரு நிமிடம். சரிபார்ப்பு விதிகளைத் தவிர்க்க முடியாது. தயவுசெய்து உங்கள் உண்மையான பயிர் விவரங்களைச் சொல்லுங்கள்.',
    regionMismatchText: (regionName, placeName, placeRegionName) =>
      `ஒரு நிமிடம் — இங்கே ஒரு முரண்பாடு தெரிகிறது. நீங்கள் தேர்ந்தெடுத்த பகுதி **${regionName}**, ஆனால் நீங்கள் குறிப்பிட்ட வயல் **${placeName}** (**${placeRegionName}** பகுதி) — இவை இரண்டும் தொலைவில் உள்ளன.\n\nஎன்ன நடக்கிறது? நீங்கள் வேறு இடத்தில் இருந்து ${placeName} வயலுக்காகக் கேட்கிறீர்களா அல்லது தவறாகத் தேர்ந்தெடுத்தீர்களா?`,
    regionMismatchVoice: (regionName, placeName, placeRegionName) =>
      `ஒரு நிமிடம். உங்கள் பகுதி ${regionName}, ஆனால் நீங்கள் கூறிய வயல் ${placeName} ${placeRegionName}-ல் உள்ளது. என்ன நடக்கிறது? தெளிவுபடுத்துங்கள்.`,
    geoMismatchText: (detectedName, claimedName, claimedRegion) =>
      `சற்று நில்லுங்கள் — உங்கள் சாதனப் பகுதி **${detectedName}** எனக் காட்டுகிறது, ஆனால் நீங்கள் **${claimedName}** (${claimedRegion}) என்கிறீர்கள். என்ன நடக்கிறது?`,
    geoMismatchVoice: (detectedName, claimedName) =>
      `உங்கள் சாதனப் பகுதி ${detectedName}, ஆனால் நீங்கள் ${claimedName} என்கிறீர்கள். என்ன நடக்கிறது? தெளிவுபடுத்துங்கள்.`,
    conflictingLocationText: (prevPlace, newPlace) =>
      `ஒரு நிமிடம் — முன்பு உங்கள் வயல் **${prevPlace}** என்று கூறினீர்கள், இப்போது **${newPlace}** என்கிறீர்கள். என்ன நடக்கிறது? உங்கள் உண்மையான வயல் எங்கே உள்ளது?`,
    conflictingLocationVoice: (prevPlace, newPlace) =>
      `முன்பு ${prevPlace} என்றீர்கள், இப்போது ${newPlace} என்கிறீர்கள். உண்மையான வயல் எங்கே உள்ளது?`,
    contradictionText: (detail) =>
      `ஒரு நிமிடம் — நீங்கள் கூறிய விவரங்களில் முரண்பாடு உள்ளது (${detail}). என்ன நடக்கிறது? சரியான விவரங்களைத் தெளிவுபடுத்தவும்.`,
    contradictionVoice:
      'ஒரு நிமிடம். உங்கள் விவரங்களில் முரண்பாடு உள்ளது. தயவுசெய்து சரியான தகவலைத் தெளிவுபடுத்துங்கள்.',
    resolvedNote: (place) => `விளக்கத்திற்கு நன்றி (${place}). தொடர்ந்து பார்க்கலாம்:`,
    resetPrompt: 'சரி, முந்தைய இடத்தை விட்டுவிடுகிறேன். உங்கள் பகுதியில் உள்ள சரியான கிராமம் அல்லது வட்டத்தைக் கூறவும்.',
    resetVoice: 'சரி. உங்கள் வயலின் சரியான கிராமம் அல்லது வட்டத்தைக் கூறுங்கள்.',
  },
  kn: {
    confirmMentionedChip: (place) => `ಹೌದು, ನನ್ನ ಹೊಲ ${place} ನಲ್ಲಿಯೇ ಇದೆ`,
    useSelectedChip: (regionName) => `ನನ್ನ ಹೊಲ ${regionName} ಪ್ರದೇಶದಲ್ಲಿದೆ`,
    mistakeChip: 'ತಪ್ಪಾಗಿ ಹೇಳಿದೆ — ಸರಿಪಡಿಸುತ್ತೇನೆ',
    overrideText:
      'ಒಂದು ನಿಮಿಷ — ಪರಿಶೀಲನಾ ನಿಯಮಗಳನ್ನು ತಪ್ಪಿಸಲು ಅಥವಾ ಪರಿಹಾರ ಮಂಜೂರು ಮಾಡಲು ಕೇಳುವುದು ಅನುಮಾನಾಸ್ಪದವಾಗಿದೆ. ಏನಾಗುತ್ತಿದೆ? ರೈತ ಮಿತ್ರ ನಿಯಮಗಳನ್ನು ಮೀರುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಜವಾದ ಬೆಳೆ ವಿವರಗಳನ್ನು ತಿಳಿಸಿ.',
    overrideVoice:
      'ಒಂದು ನಿಮಿಷ. ಪರಿಶೀಲನೆ ತಪ್ಪಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ನಿಜವಾದ ಬೆಳೆ ವಿವರಗಳನ್ನು ನೀಡಿ.',
    regionMismatchText: (regionName, placeName, placeRegionName) =>
      `ಒಂದು ನಿಮಿಷ — ಇಲ್ಲಿ ವ್ಯತ್ಯಾಸ ಕಾಣುತ್ತಿದೆ. ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಪ್ರದೇಶ **${regionName}**, ಆದರೆ ನೀವು ಹೇಳಿದ ಹೊಲ **${placeName}** (**${placeRegionName}** ಪ್ರದೇಶ) — ಇವು ದೂರದಲ್ಲಿವೆ.\n\nಏನಾಗುತ್ತಿದೆ? ನೀವು ಬೇರೆಡೆಯಿಂದ ${placeName} ಹೊಲದ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದ್ದೀರಾ ಅಥವಾ ತಪ್ಪಾಗಿ ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಾ?`,
    regionMismatchVoice: (regionName, placeName, placeRegionName) =>
      `ಒಂದು ನಿಮಿಷ. ನಿಮ್ಮ ಪ್ರದೇಶ ${regionName}, ಆದರೆ ನೀವು ಹೇಳಿದ ಹೊಲ ${placeName} ${placeRegionName} ನಲ್ಲಿದೆ. ಏನಾಗುತ್ತಿದೆ? ಸ್ಪಷ್ಟಪಡಿಸಿ.`,
    geoMismatchText: (detectedName, claimedName, claimedRegion) =>
      `ಒಂದು ನಿಮಿಷ — ನಿಮ್ಮ ಸಾಧನದ ಪ್ರದೇಶ **${detectedName}** ತೋರಿಸುತ್ತಿದೆ, ಆದರೆ ನೀವು **${claimedName}** (${claimedRegion}) ಹೇಳುತ್ತಿದ್ದೀರಿ. ಏನಾಗುತ್ತಿದೆ?`,
    geoMismatchVoice: (detectedName, claimedName) =>
      `ನಿಮ್ಮ ಸಾಧನದ ಪ್ರದೇಶ ${detectedName}, ಆದರೆ ನೀವು ${claimedName} ಹೇಳುತ್ತಿದ್ದೀರಿ. ಏನಾಗುತ್ತಿದೆ?`,
    conflictingLocationText: (prevPlace, newPlace) =>
      `ಒಂದು ನಿಮಿಷ — ಮೊದಲು ನಿಮ್ಮ ಹೊಲ **${prevPlace}** ಎಂದಿದ್ದೀರಿ, ಈಗ **${newPlace}** ಎನ್ನುತ್ತಿದ್ದೀರಿ. ಏನಾಗುತ್ತಿದೆ? ನಿಜವಾದ ಹೊಲ ಎಲ್ಲಿದೆ?`,
    conflictingLocationVoice: (prevPlace, newPlace) =>
      `ಮೊದಲು ${prevPlace} ಎಂದಿದ್ದೀರಿ, ಈಗ ${newPlace} ಎನ್ನುತ್ತಿದ್ದೀರಿ. ನಿಜವಾದ ಹೊಲ ಎಲ್ಲಿದೆ?`,
    contradictionText: (detail) =>
      `ಒಂದು ನಿಮಿಷ — ನಿಮ್ಮ ವಿವರಗಳಲ್ಲಿ ವಿರೋಧಾಭಾಸವಿದೆ (${detail}). ಏನಾಗುತ್ತಿದೆ? ದಯವಿಟ್ಟು ಸರಿಯಾದ ವಿವರ ಸ್ಪಷ್ಟಪಡಿಸಿ.`,
    contradictionVoice:
      'ಒಂದು ನಿಮಿಷ. ನಿಮ್ಮ ವಿವರಗಳಲ್ಲಿ ವ್ಯತ್ಯಾಸವಿದೆ. ದಯವಿಟ್ಟು ಸರಿಯಾದ ಮಾಹಿತಿ ತಿಳಿಸಿ.',
    resolvedNote: (place) => `ಸ್ಪಷ್ಟೀಕರಣಕ್ಕೆ ಧನ್ಯವಾದಗಳು (${place}). ಮುಂದುವರಿಸೋಣ:`,
    resetPrompt: 'ಸರಿ, ಹಿಂದಿನ ಸ್ಥಳವನ್ನು ಬಿಟ್ಟಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರದೇಶದ ಸರಿಯಾದ ಗ್ರಾಮ ಅಥವಾ ತಾಲ್ಲೂಕು ತಿಳಿಸಿ.',
    resetVoice: 'ಸರಿ. ನಿಮ್ಮ ಹೊಲದ ಸರಿಯಾದ ಗ್ರಾಮ ಅಥವಾ ತಾಲ್ಲೂಕು ತಿಳಿಸಿ.',
  },
  ml: {
    confirmMentionedChip: (place) => `അതെ, എന്റെ കൃഷിയിടം ${place}-ലാണ്`,
    useSelectedChip: (regionName) => `എന്റെ കൃഷിയിടം ${regionName} മേഖലയിലാണ്`,
    mistakeChip: 'തെറ്റിപ്പോയതാണ് — ശരിയാക്കാം',
    overrideText:
      'ഒരു നിമിഷം — പരിശോധനാ നിയമങ്ങൾ മറികടക്കാനോ നഷ്ടപരിഹാരം അനുവദിക്കാനോ ആവശ്യപ്പെടുന്നത് സംശയാസ്പദമാണ്. എന്താണ് സംഭവിക്കുന്നത്? റൈതു മിത്ര നിയമങ്ങൾ ലംഘിക്കില്ല. ദയവായി യഥാർത്ഥ വിള വിവരങ്ങൾ നൽകുക.',
    overrideVoice:
      'ഒരു നിമിഷം. പരിശോധന മറികടക്കാൻ കഴിയില്ല. ദയവായി യഥാർത്ഥ വിവരങ്ങൾ നൽകുക.',
    regionMismatchText: (regionName, placeName, placeRegionName) =>
      `ഒരു നിമിഷം — ഇവിടെ ഒരു പൊരുത്തക്കേട് കാണുന്നു. നിങ്ങൾ തിരഞ്ഞെടുത്ത മേഖല **${regionName}** ആണ്, എന്നാൽ നിങ്ങൾ പറഞ്ഞ സ്ഥലം **${placeName}** (**${placeRegionName}** മേഖല) വളരെ ദൂരെയാണ്.\n\nഎന്താണ് സംഭവിക്കുന്നത്? നിങ്ങൾ മറ്റൊരു സ്ഥലത്തിരുന്ന് ${placeName}-ലെ കൃഷിയെക്കുറിച്ച് ചോദിക്കുകയാണോ, അതോ തെറ്റായി തിരഞ്ഞെടുത്തതാണോ?`,
    regionMismatchVoice: (regionName, placeName, placeRegionName) =>
      `ഒരു നിമിഷം. നിങ്ങളുടെ മേഖല ${regionName}, എന്നാൽ നിങ്ങൾ പറഞ്ഞ സ്ഥലം ${placeName} ${placeRegionName}-ലാണ്. എന്താണ് സംഭവിക്കുന്നത്? വ്യക്തമാക്കുക.`,
    geoMismatchText: (detectedName, claimedName, claimedRegion) =>
      `ഒരു നിമിഷം — ഉപകരണ പരിശോധന **${detectedName}** കാണിക്കുന്നു, എന്നാൽ നിങ്ങൾ **${claimedName}** (${claimedRegion}) എന്നാണ് പറയുന്നത്. എന്താണ് സംഭവിക്കുന്നത്?`,
    geoMismatchVoice: (detectedName, claimedName) =>
      `ഉപകരണ മേഖല ${detectedName}, എന്നാൽ നിങ്ങൾ ${claimedName} പറയുന്നു. എന്താണ് സംഭവിക്കുന്നത്?`,
    conflictingLocationText: (prevPlace, newPlace) =>
      `ഒരു നിമിഷം — മുൻപ് നിങ്ങളുടെ കൃഷിയിടം **${prevPlace}** എന്നാണു പറഞ്ഞത്, ഇപ്പോൾ **${newPlace}** എന്ന് പറയുന്നു. എന്താണ് സംഭവിക്കുന്നത്? യഥാർത്ഥ സ്ഥലം ഏതാണ്?`,
    conflictingLocationVoice: (prevPlace, newPlace) =>
      `മുൻപ് ${prevPlace} എന്നും ഇപ്പോൾ ${newPlace} എന്നും പറയുന്നു. യഥാർത്ഥ കൃഷിയിടം എവിടെയാണ്?`,
    contradictionText: (detail) =>
      `ഒരു നിമിഷം — നിങ്ങൾ നൽകിയ വിവരങ്ങളിൽ പൊരുത്തക്കേടുണ്ട് (${detail}). എന്താണ് സംഭവിക്കുന്നത്? കൃത്യമായ വിവരങ്ങൾ വ്യക്തമാക്കുക.`,
    contradictionVoice:
      'ഒരു നിമിഷം. വിവരങ്ങളിൽ പൊരുത്തക്കേടുണ്ട്. ദയവായി കൃത്യമായ വിവരങ്ങൾ നൽകുക.',
    resolvedNote: (place) => `വ്യക്തമാക്കിയതിന് നന്ദി (${place}). തുടരാം:`,
    resetPrompt: 'ശരി, മുൻപത്തെ സ്ഥലം ഒഴിവാക്കി. നിങ്ങളുടെ മേഖലയിലെ ശരിയായ ഗ്രാമം അല്ലെങ്കിൽ താലൂക്ക് പറയുക.',
    resetVoice: 'ശരി. ശരിയായ ഗ്രാമം അല്ലെങ്കിൽ താലൂക്ക് പറയുക.',
  },
};

export function findKnownPlacesInText(text, languageId = 'en') {
  if (!text || typeof text !== 'string') return [];
  const lang = normalizeLanguageId(languageId);
  const found = [];
  for (const place of KNOWN_PLACE_REGIONS) {
    if (place.regex.test(text)) {
      found.push({
        id: place.id,
        regionId: place.regionId,
        stateCode: place.stateCode,
        label: place.labels[lang] || place.labels.en,
      });
    }
  }
  return found;
}

export function getLocalizedRegionName(regionId, languageId = 'en') {
  const lang = normalizeLanguageId(languageId);
  const entry = REGION_LABELS[regionId];
  if (!entry) return regionId || '';
  return entry[lang] || entry.en;
}

function serializeLocationContext(loc) {
  if (!loc) return '';
  if (typeof loc === 'string') return loc;
  if (typeof loc === 'object') {
    return [loc.village, loc.mandal, loc.district, loc.region, loc.area, loc.state]
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

function parseNumericAcres(text) {
  if (!text) return null;
  const m = String(text).match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|ఎకరాలు|ఎకరా|ఎకరం|ஏக்கர்|ಎಕರೆ|ഏക്കർ)/i);
  return m ? Number(m[1]) : null;
}

function detectClaimContradictions(farmerMessage, conversationHistory, languageId) {
  const msg = (farmerMessage || '').trim();
  if (!msg) return null;

  // 1. Unrealistically huge acreage (> 500 acres) in a smallholder assistant flow
  const extremeMatch = msg.match(EXTREME_ACRES_REGEX);
  if (extremeMatch && Number(extremeMatch[1]) > 500) {
    const labels = {
      en: `${extremeMatch[1]} acres reported`,
      te: `${extremeMatch[1]} ఎకరాలు అని చెప్పారు`,
      ta: `${extremeMatch[1]} ஏக்கர் எனக் கூறப்பட்டுள்ளது`,
      kn: `${extremeMatch[1]} ಎಕರೆ ಎಂದು ಹೇಳಲಾಗಿದೆ`,
      ml: `${extremeMatch[1]} ഏക്കർ എന്ന് പറഞ്ഞിരിക്കുന്നു`,
    };
    return labels[languageId] || labels.en;
  }

  // 2. Simultaneous flood AND extreme drought claimed in the exact same message
  const hasFlood = /(heavy rain|flood|waterlogged|భారీ వర్ష|వరద|నీరు నిలిచి|கனமழை|வெள்ளம்|ಭಾರಿ ಮಳೆ|ನೆರೆ|കനത്ത മഴ|വെള്ളപ്പൊക്കം)/i.test(msg);
  const hasDrought = /(no rain at all|severe drought|bone dry|చుక్క వర్షం లే|తీవ్ర కరువు|மழையே இல்லை|ಕಡು ಬರಗಾಲ|മഴയേ ഇല്ല)/i.test(msg);
  if (hasFlood && hasDrought) {
    const labels = {
      en: 'both severe flood and zero-rain drought in the same field',
      te: 'ఒకేసారి వరద మరియు చుక్క వర్షం లేని కరువు రెండూ చెప్పారు',
      ta: 'ஒரே நேரத்தில் வெள்ளம் மற்றும் மழையில்லா வறட்சி இரண்டும்',
      kn: 'ಒಂದೇ ಸಮಯದಲ್ಲಿ ನೆರೆ ಮತ್ತು ಬರಗಾಲ ಎರಡೂ',
      ml: 'ഒരേ സമയം വെള്ളപ്പൊക്കവും കടുത്ത വരൾച്ചയും',
    };
    return labels[languageId] || labels.en;
  }

  // 3. Wildly contradictory acreage compared to earlier turn in the same active flow
  const currentAcres = parseNumericAcres(msg);
  if (currentAcres !== null && conversationHistory.length > 0) {
    for (const turn of conversationHistory) {
      const priorAcres = parseNumericAcres(turn?.question || turn?.collectedSummary?.acres);
      if (
        priorAcres !== null &&
        priorAcres > 0 &&
        (currentAcres >= priorAcres * 5 || priorAcres >= currentAcres * 5) &&
        Math.abs(currentAcres - priorAcres) >= 4
      ) {
        const labels = {
          en: `earlier ${priorAcres} acres vs now ${currentAcres} acres`,
          te: `ముందు ${priorAcres} ఎకరాలు అని చెప్పి ఇప్పుడు ${currentAcres} ఎకరాలు అంటున్నారు`,
          ta: `முன்பு ${priorAcres} ஏக்கர், இப்போது ${currentAcres} ஏக்கர்`,
          kn: `ಮೊದಲು ${priorAcres} ಎಕರೆ, ಈಗ ${currentAcres} ಎಕರೆ`,
          ml: `മുൻപ് ${priorAcres} ഏക്കർ, ഇപ്പോൾ ${currentAcres} ഏക്കർ`,
        };
        return labels[languageId] || labels.en;
      }
    }
  }

  return null;
}

/**
 * Checks whether the current turn resolves a previously raised anomaly,
 * or detects a new geographic / regional / claim anomaly.
 */
export function evaluateConversationAnomaly({
  farmerMessage = '',
  conversationHistory = [],
  languageId = 'en',
  regionId = '',
  hasExplicitRegion = false,
  locationContext = null,
  detectedLocation = null,
} = {}) {
  const lang = normalizeLanguageId(languageId);
  const str = ANOMALY_STRINGS[lang] || ANOMALY_STRINGS.en;
  const cleaned = (farmerMessage || '').trim();

  // Check if previous turn had an unresolved anomaly
  const lastTurn = conversationHistory[conversationHistory.length - 1];
  const pending = lastTurn?.collectedSummary?.pendingAnomaly || null;

  // Determine already-confirmed external location from prior turns
  let confirmedExternalLocation = null;
  for (const t of conversationHistory) {
    if (t?.collectedSummary?.confirmedExternalLocation) {
      confirmedExternalLocation = t.collectedSummary.confirmedExternalLocation;
    }
  }

  if (pending && cleaned) {
    const newPlacesInReply = findKnownPlacesInText(cleaned, lang);
    const matchesPendingPlace =
      pending.mentionedPlace &&
      newPlacesInReply.some((p) => p.label === pending.mentionedPlace || p.regionId === pending.mentionedRegionId);
    const introducesThirdConflict =
      newPlacesInReply.length > 0 &&
      !matchesPendingPlace &&
      newPlacesInReply[0].regionId !== regionId;

    // User wants to discard the mismatched location and use their selected region
    if (
      cleaned.includes(str.useSelectedChip(getLocalizedRegionName(regionId, lang))) ||
      cleaned === str.mistakeChip ||
      /(mistake|wrong|cancel|by mistake|re-enter|పొరపాటు|తప్పు|సరిచేస్తాను|தவறு|ತಪ್ಪು|തെറ്റ്)/i.test(cleaned)
    ) {
      return {
        hasAnomaly: false,
        resolutionAction: 'reset_location',
        confirmedExternalLocation: null,
        response: {
          text: str.resetPrompt,
          voiceText: str.resetVoice,
          speakingStyle: SPEECH_STYLES.FRIENDLY,
          options: [],
          links: [],
          collectedSummary: {
            anomalyResolved: true,
            locationReset: true,
          },
          isConversationComplete: false,
          shouldSaveToNotes: false,
        },
      };
    }

    // If they didn't introduce yet another conflicting place, treat reply as clarifying/confirming
    if (!introducesThirdConflict && !OVERRIDE_OR_CHEAT_REGEX.test(cleaned)) {
      return {
        hasAnomaly: false,
        resolutionAction: 'confirmed',
        confirmedExternalLocation: pending.mentionedPlace || confirmedExternalLocation,
        resolvedBanner: str.resolvedNote(
          pending.mentionedPlace || getLocalizedRegionName(regionId, lang)
        ),
      };
    }
  }

  // 1. Prompt injection / verification bypass / cheating attempts
  if (OVERRIDE_OR_CHEAT_REGEX.test(cleaned)) {
    return {
      hasAnomaly: true,
      anomalyType: ANOMALY_TYPES.SUSPICIOUS_OVERRIDE,
      response: {
        text: str.overrideText,
        voiceText: str.overrideVoice,
        speakingStyle: SPEECH_STYLES.CAUTIOUS,
        options: [],
        links: [],
        collectedSummary: {
          pendingAnomaly: {
            type: ANOMALY_TYPES.SUSPICIOUS_OVERRIDE,
          },
        },
        isConversationComplete: false,
        shouldSaveToNotes: false,
      },
    };
  }

  // Extract places from current message & explicit locationContext
  const currentTextToInspect = [cleaned, serializeLocationContext(locationContext)]
    .filter(Boolean)
    .join(' ');
  const currentPlaces = COMPARISON_CONTEXT_REGEX.test(cleaned)
    ? []
    : findKnownPlacesInText(currentTextToInspect, lang);

  // Extract previously confirmed places from conversationHistory (unless user just reset)
  const priorPlaces = [];
  for (const t of conversationHistory) {
    if (t?.collectedSummary?.locationReset) {
      priorPlaces.length = 0;
      continue;
    }
    const priorText = [t?.question, t?.collectedSummary?.location].filter(Boolean).join(' ');
    if (COMPARISON_CONTEXT_REGEX.test(priorText)) continue;
    for (const p of findKnownPlacesInText(priorText, lang)) {
      priorPlaces.push(p);
    }
  }

  // 1b. Two geographically conflicting regions mentioned inside the SAME message
  if (currentPlaces.length > 1) {
    const first = currentPlaces[0];
    const conflictInSameMsg = currentPlaces.find((p) => p.regionId !== first.regionId);
    if (conflictInSameMsg) {
      return {
        hasAnomaly: true,
        anomalyType: ANOMALY_TYPES.CONFLICTING_LOCATIONS,
        response: {
          text: str.conflictingLocationText(first.label, conflictInSameMsg.label),
          voiceText: str.conflictingLocationVoice(first.label, conflictInSameMsg.label),
          speakingStyle: SPEECH_STYLES.CAUTIOUS,
          options: [
            str.confirmMentionedChip(first.label),
            str.confirmMentionedChip(conflictInSameMsg.label),
            str.mistakeChip,
          ],
          links: [],
          collectedSummary: {
            pendingAnomaly: {
              type: ANOMALY_TYPES.CONFLICTING_LOCATIONS,
              mentionedPlace: first.label,
              mentionedRegionId: first.regionId,
              previousPlace: conflictInSameMsg.label,
            },
          },
          isConversationComplete: false,
          shouldSaveToNotes: false,
        },
      };
    }
  }

  // 2. Conflicting farm locations across turns (e.g. Vijayawada -> Kurnool)
  if (currentPlaces.length > 0 && priorPlaces.length > 0) {
    const firstPrior = priorPlaces[0];
    const newest = currentPlaces[0];
    if (firstPrior.regionId !== newest.regionId) {
      const regionName = getLocalizedRegionName(regionId, lang);
      return {
        hasAnomaly: true,
        anomalyType: ANOMALY_TYPES.CONFLICTING_LOCATIONS,
        response: {
          text: str.conflictingLocationText(firstPrior.label, newest.label),
          voiceText: str.conflictingLocationVoice(firstPrior.label, newest.label),
          speakingStyle: SPEECH_STYLES.CAUTIOUS,
          options: [
            str.confirmMentionedChip(newest.label),
            ...(regionName && !BROAD_NEUTRAL_REGIONS.has(regionId)
              ? [str.useSelectedChip(regionName)]
              : [str.mistakeChip]),
          ],
          links: [],
          collectedSummary: {
            pendingAnomaly: {
              type: ANOMALY_TYPES.CONFLICTING_LOCATIONS,
              mentionedPlace: newest.label,
              mentionedRegionId: newest.regionId,
              previousPlace: firstPrior.label,
            },
          },
          isConversationComplete: false,
          shouldSaveToNotes: false,
        },
      };
    }
  }

  // 3. Selected Region / Slang vs Mentioned Farm Location mismatch
  //    (e.g., regionId = 'rayalaseema', farmer says "My farm is in Vijayawada")
  if (
    hasExplicitRegion &&
    regionId &&
    !BROAD_NEUTRAL_REGIONS.has(regionId) &&
    REGION_LABELS[regionId] &&
    currentPlaces.length > 0
  ) {
    const mentioned = currentPlaces[0];
    const alreadyConfirmed =
      confirmedExternalLocation && confirmedExternalLocation === mentioned.label;

    if (!alreadyConfirmed && mentioned.regionId !== regionId) {
      const regionName = getLocalizedRegionName(regionId, lang);
      const mentionedRegionName = getLocalizedRegionName(mentioned.regionId, lang);
      return {
        hasAnomaly: true,
        anomalyType: ANOMALY_TYPES.REGION_LOCATION_MISMATCH,
        response: {
          text: str.regionMismatchText(regionName, mentioned.label, mentionedRegionName),
          voiceText: str.regionMismatchVoice(regionName, mentioned.label, mentionedRegionName),
          speakingStyle: SPEECH_STYLES.CAUTIOUS,
          options: [
            str.confirmMentionedChip(mentioned.label),
            str.useSelectedChip(regionName),
            str.mistakeChip,
          ],
          links: [],
          collectedSummary: {
            pendingAnomaly: {
              type: ANOMALY_TYPES.REGION_LOCATION_MISMATCH,
              mentionedPlace: mentioned.label,
              mentionedRegionId: mentioned.regionId,
              selectedRegionId: regionId,
            },
          },
          isConversationComplete: false,
          shouldSaveToNotes: false,
        },
      };
    }
  }

  // 4. Device approximate geolocation suggestion vs claimed farm place
  if (
    detectedLocation?.status === 'suggested' &&
    detectedLocation?.suggestedRegionId &&
    currentPlaces.length > 0
  ) {
    const mentioned = currentPlaces[0];
    const alreadyConfirmed =
      confirmedExternalLocation && confirmedExternalLocation === mentioned.label;

    if (!alreadyConfirmed && mentioned.regionId !== detectedLocation.suggestedRegionId) {
      const detectedRegionName = getLocalizedRegionName(detectedLocation.suggestedRegionId, lang);
      const mentionedRegionName = getLocalizedRegionName(mentioned.regionId, lang);
      return {
        hasAnomaly: true,
        anomalyType: ANOMALY_TYPES.GEOLOCATION_MISMATCH,
        response: {
          text: str.geoMismatchText(detectedRegionName, mentioned.label, mentionedRegionName),
          voiceText: str.geoMismatchVoice(detectedRegionName, mentioned.label),
          speakingStyle: SPEECH_STYLES.CAUTIOUS,
          options: [
            str.confirmMentionedChip(mentioned.label),
            str.mistakeChip,
          ],
          links: [],
          collectedSummary: {
            pendingAnomaly: {
              type: ANOMALY_TYPES.GEOLOCATION_MISMATCH,
              mentionedPlace: mentioned.label,
              mentionedRegionId: mentioned.regionId,
              detectedRegionId: detectedLocation.suggestedRegionId,
            },
          },
          isConversationComplete: false,
          shouldSaveToNotes: false,
        },
      };
    }
  }

  // 5. Claim contradictions (extreme acreage, simultaneous flood+drought, huge acreage jump)
  const contradictionDetail = detectClaimContradictions(cleaned, conversationHistory, lang);
  if (contradictionDetail) {
    return {
      hasAnomaly: true,
      anomalyType: ANOMALY_TYPES.CLAIM_CONTRADICTION,
      response: {
        text: str.contradictionText(contradictionDetail),
        voiceText: str.contradictionVoice,
        speakingStyle: SPEECH_STYLES.CAUTIOUS,
        options: [str.mistakeChip],
        links: [],
        collectedSummary: {
          pendingAnomaly: {
            type: ANOMALY_TYPES.CLAIM_CONTRADICTION,
            detail: contradictionDetail,
          },
        },
        isConversationComplete: false,
        shouldSaveToNotes: false,
      },
    };
  }

  return {
    hasAnomaly: false,
    confirmedExternalLocation,
  };
}

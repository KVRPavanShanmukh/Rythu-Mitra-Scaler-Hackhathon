/**
 * Multilingual Agricultural Intent Classification with Sentence-Level Negation & Precedence.
 *
 * Supports English (`en`), Telugu (`te`), Tamil (`ta`), Kannada (`kn`), and Malayalam (`ml`):
 * 1. CROP_DIVERSIFICATION_AND_RISK_PLANNING:
 *    - Alternative crops instead of paddy/previous crop, next-season crop selection,
 *      future crop-loss prevention, rain preparedness, or future loss action checklist.
 *    - Takes precedence over raw loss/government words whenever the farmer negates
 *      government help/compensation OR frames past loss strictly as background for future planning.
 * 2. CROP_LOSS_COMPENSATION:
 *    - Active claim, relief, compensation, or disaster-damage reporting requests when NOT negated.
 * 3. GOVERNMENT_SCHEMES:
 *    - Farmer welfare schemes, agricultural subsidies, eligibility, required documents.
 * 4. CROP_DISEASE:
 *    - Leaf spots, yellowing, wilting, pests, drying leaves, poor crop growth.
 * 5. Active multi-turn continuation (only when not switching topics or negating the prior flow).
 * 6. GENERAL_AGRICULTURE.
 */

export const INTENTS = {
  CROP_LOSS_COMPENSATION: 'CROP_LOSS_COMPENSATION',
  GOVERNMENT_SCHEMES: 'GOVERNMENT_SCHEMES',
  CROP_DISEASE: 'CROP_DISEASE',
  CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'CROP_DIVERSIFICATION_AND_RISK_PLANNING',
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
  'subsidy',
  'subsidies',
  'scheme',
  'schemes',
  'welfare',
  'eligibility',
  'documents',
  'pm kisan',
  'apply for scheme',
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
  'திட்டம்',
  'திட்டங்கள்',
  'மானியம்',
  'விதை மானியம்',
  'தகுதி',
  'ஆவணங்கள்',
  'விண்ணப்பம்',
  'அரசு திட்டம்',
  'ಯೋಜನೆ',
  'ಯೋಜನೆಗಳು',
  'ಸಬ್ಸಿಡಿ',
  'ರೈತ ಸಿರಿ',
  'ಅರ್ಹತೆ',
  'ದಾಖಲೆಗಳು',
  'ಅರ್ಜಿ',
  'ಬೀಜ ಸಬ್ಸಿಡಿ',
  'ಸರ್ಕಾರಿ ಯೋಜನೆ',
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

/**
 * Sentence-level negation patterns indicating the farmer is NOT seeking government compensation/help.
 */
const COMPENSATION_NEGATION_PATTERNS = [
  // English
  /\b(?:do not|don't|dont|not)\s+(?:expect|want|need|asking for|ask for|discussing|discuss)\s+(?:any\s+)?(?:government|govt|compensation|relief|assistance|help)\b/i,
  /\bno\s+(?:government|govt)\s+(?:help|assistance|support|relief|compensation)\b/i,
  /\bcompensation\s+is\s+not\s+(?:my\s+)?(?:concern|focus|question)\b/i,
  /\bnot\s+about\s+compensation\b/i,
  // Telugu
  /ప్రభుత్వ[^\s]{0,6}\s*(?:నుంచి|నుండి)?\s*(?:ఎటువంటి|ఏ|ఏమీ|ఏమైనా)?\s*(?:సాయం|సహాయం|పరిహారం|డబ్బు)\s*(?:దొరకదు|రాదు|అవసరం\s*లేదు|వద్దు|ఆశించట్లేదు|ఆశించడం\s*లేదు)/i,
  /(?:నాకు\s*)?(?:నష్టపరిహారం|పరిహారం|ప్రభుత్వ\s*సహాయం|సాయం)\s*(?:వద్దు|అక్కర్లేదు|అవసరం\s*లేదు|రాదు|గురించి\s*కాదు)/i,
  // Tamil
  /(?:அரசு\s*உதவி|உதவி|நிவாரணம்|இழப்பீடு)\s*(?:கிடைக்காது|வரப்போவதில்லை|வேண்டாம்|தேவையில்லை|எதிர்பார்க்கவில்லை)/i,
  // Kannada
  /(?:ಸರ್ಕಾರ[ದ]*\s*(?:ಸಹಾಯ|ನೆರವು)|ಪರಿಹಾರ|ನೆರವು)\s*(?:ಸಿಗುವುದಿಲ್ಲ|ಸಿಗಲ್ಲ|ಬೇಡ|ಬೇಕಿಲ್ಲ|ನಿರೀಕ್ಷಿಸುತ್ತಿಲ್ಲ)/i,
  // Malayalam
  /(?:സർക്കാർ\s*സഹായം|സഹായം|നഷ്ടപരിഹാരം)\s*(?:കിട്ടില്ല|ലഭിക്കില്ല|വേണ്ട|ആവശ്യമില്ല|പ്രതീക്ഷിക്കുന്നില്ല)/i,
];

/**
 * Crop diversification and next-season / alternative crop selection signals.
 */
const DIVERSIFICATION_KEYWORDS = [
  // English
  'another crop',
  'different crop',
  'alternative crop',
  'instead of paddy',
  'other than paddy',
  'replace paddy',
  'which crop to grow',
  'what crop can i grow',
  'what crop should i grow',
  'crops suit',
  'next crop',
  'next season',
  'next year',
  'crop diversification',
  'crop rotation',
  // Telugu
  'వేరే పంట',
  'ధాన్యం కాకుండా',
  'వరి కాకుండా',
  'వరి బదులు',
  'వరికి బదులుగా',
  'మరో పంట',
  'ఏ పంట వేయాలి',
  'ఏది వేయాలి',
  'ఏ పంటలు వేయాలి',
  'ఎటువంటి పంట వేయవచ్చు',
  'ఏ పంట వేయవచ్చు',
  'వచ్చే పంట',
  'వచ్చే ఏడాది',
  'పంట వేద్దాం అనుకుంటున్నా',
  'పంట మార్పిడి',
  'పంటను మార్చ',
  // Tamil
  'வேறு பயிர்',
  'மாற்று பயிர்',
  'நெல் தவிர',
  'நெல்லுக்கு பதில்',
  'எந்த பயிர் போடலாம்',
  'என்ன பயிர் போடலாம்',
  'அடுத்த பருவம்',
  'அடுத்த பயிர்',
  'பயிர் மாற்றம்',
  // Kannada
  'ಬೇರೆ ಬೆಳೆ',
  'ಪರ್ಯಾಯ ಬೆಳೆ',
  'ಭತ್ತ ಬಿಟ್ಟು',
  'ಭತ್ತದ ಬದಲು',
  'ಯಾವ ಬೆಳೆ ಬೆಳೆಯಬೇಕು',
  'ಯಾವ ಬೆಳೆ ಹಾಕಬೇಕು',
  'ಮುಂದಿನ ಬೆಳೆ',
  'ಬೆಳೆ ಬದಲಾವಣೆ',
  // Malayalam
  'മറ്റൊരു വിള',
  'ബദൽ വിള',
  'നെല്ല് അല്ലാതെ',
  'നെല്ലിന് പകരം',
  'ഏത് വിള നടാം',
  'എന്ത് വിള നടാം',
  'അടുത്ത കൃഷി',
  'വിള മാറ്റം',
];

/**
 * Future risk prevention, precautions, and what-to-do-if-next-crop-is-damaged signals.
 */
const FUTURE_RISK_KEYWORDS = [
  // English
  'avoid future crop loss',
  'avoid future loss',
  'prevent crop loss',
  'future crop loss',
  'future risk',
  'precautions',
  'if the next crop is damaged',
  'if future crop is damaged',
  'if another crop is damaged',
  'next crop is also damaged',
  'extreme rainfall',
  'prepare for heavy rain',
  // Telugu
  'నష్టం రాకుండా',
  'నష్టం తగ్గించుకోవడానికి',
  'నష్టం వచ్చినట్లయితే',
  'నష్టం వస్తే',
  'భవిష్యత్తులో',
  'ముందు జాగ్రత్త',
  'జాగ్రత్తలు తీసుకోవాలి',
  'precautions',
  'వచ్చే పంటని ఎలా వేయాలి',
  'మళ్లీ నష్టం',
  'వేరే పంట వేసినా కూడా నష్టం',
  'అప్పుడు నేనేం చేయాలి',
  // Tamil
  'நஷ்டம் வராமல்',
  'இனிமேல் நஷ்டம்',
  'எதிர்காலத்தில்',
  'முன்னெச்சரிக்கை',
  'அடுத்த பயிர் சேதம்',
  'மீண்டும் சேதமானால்',
  'அப்போது என்ன செய்ய வேண்டும்',
  // Kannada
  'ನಷ್ಟವಾಗದಂತೆ',
  'ನಷ್ಟ ತಡೆಯಲು',
  'ಭವಿಷ್ಯದಲ್ಲಿ',
  'ಮುನ್ನೆಚ್ಚರಿಕೆ',
  'ಮುಂದಿನ ಬೆಳೆ ಹಾನಿ',
  'ಮತ್ತೆ ಹಾನಿಯಾದರೆ',
  'ಆಗ ಏನು ಮಾಡಬೇಕು',
  // Malayalam
  'നഷ്ടം വരാതെ',
  'ഭാവിയിൽ',
  'മുൻകരുതൽ',
  'അടുത്ത വിള നശിച്ചാൽ',
  'വീണ്ടും നഷ്ടം വന്നാൽ',
  'അപ്പോൾ എന്ത് ചെയ്യണം',
];

/**
 * Explicit active request for claiming compensation / financial relief for current/past damage.
 */
const EXPLICIT_COMPENSATION_ASK_PATTERNS = [
  /(?:how\s+to\s+(?:get|claim|apply\s+for)|want\s+to\s+claim|check)\s+(?:crop\s+)?(?:compensation|relief|input\s*subsidy|insurance\s*claim)/i,
  /(?:నష్టపరిహారం|పరిహారం|సబ్సిడీ)\s*(?:ఎలా\s*పొందాలి|ఎలా\s*వస్తుంది|కోసం|దరఖాస్తు|వస్తుందా|కావాలి)/i,
  /ప్రభుత్వం\s*(?:ఏమైనా|నుంచి)?\s*సహాయం\s*చేస్తుందా/i,
  /(?:இழப்பீடு|நிவாரணம்)\s*(?:எப்படி|பெறுவது|விண்ணப்பிக்க)/i,
  /(?:ಪರಿಹಾರ|ನೆರವು)\s*(?:ಹೇಗೆ\s*ಪಡೆಯುವುದು|ಅರ್ಜಿ|ಬೇಕು)/i,
  /(?:നഷ്ടപരിഹാരം|സഹായം)\s*(?:എങ്ങനെ\s*ലഭിക്കും|അപേക്ഷ|വേണം)/i,
];

/**
 * Future insurance enrollment query alongside crop planning (secondary request, e.g. "బీమా కూడా ఎలా తీసుకోవాలి?").
 */
const INSURANCE_ENROLLMENT_PATTERNS = [
  /(?:బీమా|ఇన్సూరెన్స్|insurance|காப்பீடு|ವಿಮೆ|ഇൻഷുറൻസ്)\s*(?:కూడా|ఎలా\s*తీసుకోవాలి|how\s+to\s+(?:take|enroll|buy|get)|எப்படி\s*எடுப்பது|ಹೇಗೆ\s*ಮಾಡಿಸುವುದು|എങ്ങനെ\s*എടുക്കാം)/i,
];

/**
 * Explicit topic-switch cues when a farmer changes their mind and wants compensation instead.
 */
const COMPENSATION_SWITCH_PATTERNS = [
  /(?:changed?\s+my\s+mind|forget\s+(?:the\s+)?next\s+crop|instead.*?(?:compensation|relief)|actually\s+(?:i\s+want|tell\s+me\s+how\s+to\s+(?:get|claim|apply)).*?(?:compensation|relief))/i,
  /(?:వచ్చే\s*పంట\s*(?:కాదు|వద్దు|ఆపండి)|మనసు\s*మార్చుకున్నా|బదులుగా.*?(?:పరిహారం|నష్టపరిహారం)|ముందుగా\s*(?:పరిహారం|నష్టపరిహారం))/i,
  /(?:அடுத்த\s*பயிர்\s*வேண்டாம்|மனதை\s*மாற்றி|மாறாக.*?(?:இழப்பீடு|நிவாரணம்)|முதலில்\s*(?:இழப்பீடு|நிவாரணம்))/i,
  /(?:ಮುಂದಿನ\s*ಬೆಳೆ\s*ಬೇಡ|ಮನಸ್ಸು\s*ಬದಲಾಯಿಸಿ|ಬದಲಾಗಿ.*?(?:ಪರಿಹಾರ|ನೆರವು)|ಮೊದಲು\s*(?:ಪರಿಹಾರ|ನೆರವು))/i,
  /(?:അടുത്ത\s*വിള\s*വേണ്ട|മനസ്സ്\s*മാറ്റി|പകരം.*?(?:നഷ്ടപരിഹാരം|സഹായം)|ആദ്യം\s*(?:നഷ്ടപരിഹാരം|സഹായം))/i,
];

const COMPENSATION_CONTINUATION_SIGNALS = [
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

function matchesAnyPattern(text, patterns) {
  return patterns.some((pat) => pat.test(text));
}

export function classifyAgriculturalIntent(
  normalizedMessage,
  conversationHistory = []
) {
  const raw = (normalizedMessage || '').trim();
  const text = raw.toLowerCase();
  if (!text) {
    return {
      primaryIntent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      matchedSignals: [],
      negatedCompensation: false,
    };
  }

  const diversificationHits = collectMatches(text, DIVERSIFICATION_KEYWORDS);
  const futureRiskHits = collectMatches(text, FUTURE_RISK_KEYWORDS);
  const hasCompNegation = matchesAnyPattern(raw, COMPENSATION_NEGATION_PATTERNS);
  const hasExplicitCompAsk = matchesAnyPattern(raw, EXPLICIT_COMPENSATION_ASK_PATTERNS);
  const hasCompSwitch = matchesAnyPattern(raw, COMPENSATION_SWITCH_PATTERNS);
  const hasInsuranceEnrollAsk = matchesAnyPattern(raw, INSURANCE_ENROLLMENT_PATTERNS);

  const lossHits = collectMatches(text, LOSS_DISASTER_KEYWORDS);
  const schemeHits = collectMatches(text, SCHEME_KEYWORDS);
  const diseaseHits = collectMatches(text, DISEASE_PEST_KEYWORDS);
  const generalHits = collectMatches(text, GENERAL_AGRI_KEYWORDS);

  const hasDiversificationOrRisk =
    diversificationHits.length > 0 || futureRiskHits.length > 0;
  const hasLoss = lossHits.length > 0;
  const hasScheme = schemeHits.length > 0;
  const hasDisease = diseaseHits.length > 0;

  // 0. Farmer explicitly changes their mind to pursue crop-loss compensation
  if (!hasCompNegation && ((hasCompSwitch && (hasLoss || hasExplicitCompAsk)) || (hasExplicitCompAsk && !hasDiversificationOrRisk && !hasInsuranceEnrollAsk))) {
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);
    if (hasScheme) secondary.push(INTENTS.GOVERNMENT_SCHEMES);

    return {
      primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
      secondaryIntents: secondary,
      matchedSignals: [...lossHits, ...(hasCompSwitch ? ['compensation-switch'] : [])],
      negatedCompensation: false,
    };
  }

  // 1. Precedence for Crop Diversification & Future Risk Planning when signaled,
  //    or when the farmer explicitly negates compensation/government assistance.
  if (hasDiversificationOrRisk || (hasCompNegation && !hasDisease && !hasScheme)) {
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);
    if (hasScheme && !hasCompNegation) secondary.push(INTENTS.GOVERNMENT_SCHEMES);
    if ((hasExplicitCompAsk || hasInsuranceEnrollAsk) && !hasCompNegation) {
      secondary.push(INTENTS.CROP_LOSS_COMPENSATION);
    }

    return {
      primaryIntent: INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING,
      secondaryIntents: secondary,
      matchedSignals: [
        ...diversificationHits,
        ...futureRiskHits,
        ...(hasCompNegation ? ['compensation-negated'] : []),
      ],
      negatedCompensation: hasCompNegation,
      hasInsuranceEnrollAsk,
    };
  }

  // 2. Compensation flow only when NOT negated and not superseded by diversification/future planning
  if (hasLoss && !hasCompNegation) {
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);
    if (hasScheme) secondary.push(INTENTS.GOVERNMENT_SCHEMES);

    return {
      primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
      secondaryIntents: secondary,
      matchedSignals: lossHits,
      negatedCompensation: false,
    };
  }

  if (hasScheme && !hasCompNegation) {
    const secondary = [];
    if (hasDisease) secondary.push(INTENTS.CROP_DISEASE);

    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: secondary,
      matchedSignals: schemeHits,
      negatedCompensation: false,
    };
  }

  const lastGuidedTurn = [...conversationHistory].reverse().find((t) => !t.isCustomQuestion);
  const ongoingIntent = lastGuidedTurn?.intent;
  const isAnsweringActiveDiversificationOption =
    ongoingIntent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING &&
    !lastGuidedTurn?.collectedSummary?.cropsEvaluated &&
    Array.isArray(lastGuidedTurn?.options) &&
    lastGuidedTurn.options.some((opt) => raw === opt || (opt.length >= 4 && raw.includes(opt)));

  if (isAnsweringActiveDiversificationOption) {
    return {
      primaryIntent: INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING,
      secondaryIntents: [],
      matchedSignals: ['diversification-option-reply'],
      negatedCompensation: hasCompNegation,
    };
  }

  if (hasDisease) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: diseaseHits,
      negatedCompensation: hasCompNegation,
    };
  }

  const hasOngoingDiversification =
    ongoingIntent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING ||
    conversationHistory.some(
      (turn) => turn.intent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING
    );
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

  if (
    ongoingIntent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING ||
    (hasOngoingDiversification &&
      ongoingIntent !== INTENTS.CROP_LOSS_COMPENSATION &&
      !hasExplicitCompAsk)
  ) {
    return {
      primaryIntent: INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING,
      secondaryIntents: [],
      matchedSignals: ['diversification-continuation'],
      negatedCompensation: hasCompNegation,
    };
  }

  if (generalHits.length > 0 && continuationHits.length === 0) {
    return {
      primaryIntent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      matchedSignals: generalHits,
      negatedCompensation: hasCompNegation,
    };
  }

  if (
    hasOngoingCompensation &&
    !hasCompNegation &&
    (continuationHits.length > 0 || text.length <= 60)
  ) {
    return {
      primaryIntent: INTENTS.CROP_LOSS_COMPENSATION,
      secondaryIntents: [],
      matchedSignals:
        continuationHits.length > 0 ? continuationHits : ['conversation-continuation'],
      negatedCompensation: false,
    };
  }

  if (hasOngoingSchemes && text.length <= 60) {
    return {
      primaryIntent: INTENTS.GOVERNMENT_SCHEMES,
      secondaryIntents: [],
      matchedSignals: ['scheme-continuation'],
      negatedCompensation: hasCompNegation,
    };
  }

  if (hasOngoingDisease && text.length <= 60) {
    return {
      primaryIntent: INTENTS.CROP_DISEASE,
      secondaryIntents: [],
      matchedSignals: ['disease-continuation'],
      negatedCompensation: hasCompNegation,
    };
  }

  return {
    primaryIntent: INTENTS.GENERAL_AGRICULTURE,
    secondaryIntents: [],
    matchedSignals: generalHits,
    negatedCompensation: hasCompNegation,
  };
}

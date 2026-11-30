/**
 * Authoritative Location & Administrative Context Resolver for Rythu Mitra.
 *
 * Administrative reorganization handled accurately:
 * - Dharmavaram (and Penukonda, Hindupur, Puttaparthi, Kadiri, Madakasira) moved from
 *   the erstwhile composite Anantapuramu district to the newly formed **Sri Sathya Sai district**
 *   of Andhra Pradesh in April 2022.
 * - Distinguishes clearly when a farmer says only "Anantapur" whether they mean
 *   present-day Anantapuramu district, the broader erstwhile Anantapur / Rayalaseema belt,
 *   or a specific mandal/town — and never stores Dharmavaram under present-day Anantapuramu district.
 * - Preserves already confirmed locations across turns and never overwrites a confirmed
 *   location with an ambiguous bare "Anantapur" match.
 */

const SRI_SATHYA_SAI_MANDALS = [
  { key: 'dharmavaram', regex: /(dharmavaram|ధర్మవరం|தர்மாவரம்|ಧರ್ಮಾವರಂ|ധർമ്മവരം)/i, label: { en: 'Dharmavaram', te: 'ధర్మవరం', ta: 'தர்மாவரம்', kn: 'ಧರ್ಮಾವರಂ', ml: 'ധർമ്മവരം' } },
  { key: 'penukonda', regex: /(penukonda|పెనుకొండ)/i, label: { en: 'Penukonda', te: 'పెనుకొండ', ta: 'பெனுகொண்டா', kn: 'ಪೆನುಕೊಂಡ', ml: 'പെനുകൊണ്ട' } },
  { key: 'hindupur', regex: /(hindupur|హిందూపూర్|హిందూపురం)/i, label: { en: 'Hindupur', te: 'హిందూపురం', ta: 'ஹிந்துபூர்', kn: 'ಹಿಂದೂಪುರ', ml: 'ഹിന്ദുപൂർ' } },
  { key: 'puttaparthi', regex: /(puttaparthi|పుట్టపర్తి)/i, label: { en: 'Puttaparthi', te: 'పుట్టపర్తి', ta: 'புட்டபர்த்தி', kn: 'ಪುಟ್ಟಪರ್ತಿ', ml: 'പുട്ടപർത്തി' } },
  { key: 'kadiri', regex: /(kadiri|కదిరి)/i, label: { en: 'Kadiri', te: 'కదిరి', ta: 'கதிரி', kn: 'ಕದಿರಿ', ml: 'കದಿരി' } },
  { key: 'madakasira', regex: /(madakasira|మడకశిర)/i, label: { en: 'Madakasira', te: 'మడకశిర', ta: 'மடகாசிரா', kn: 'ಮಡಕಶಿರಾ', ml: 'മഡകശിര' } },
];

const ANANTAPUR_REGEX = /(anantapuramu|anantapur|అనంతపురం|అనంతపూర్|அனந்தபூர்|ಅನಂತಪುರ|അനന്തപുരം)/i;
const ANANTAPUR_DISTRICT_EXPLICIT_REGEX =
  /(anantapuramu\s*district|anantapur\s*district|అనంతపురం\s*జిల్లా|అనంతపురము\s*జిల్లా|அனந்தபூர்\s*மாவட்டம்|ಅನಂತಪುರ(?:ಮು)?\s*ಜಿಲ್ಲೆ|അനന്തപുരം\s*ജില്ല)/i;
const ANANTAPUR_REGION_EXPLICIT_REGEX =
  /(anantapur\s*(?:area|region|belt)|అనంతపురం\s*(?:ప్రాంతం|ఏరియా|బెల్ట్)|rayalaseema|రాయలసీమ)/i;

const EXPLICIT_SSS_DISTRICT_REGEX =
  /(sri sathya sai|sathya sai|శ్రీ సత్యసాయి|సత్యసాయి|ஸ்ரீ சத்ய சாய்|ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ|ശ്രീ സത്യസായി)/i;

const GENERIC_LOCATION_PATTERNS = [
  /([a-zA-Z0-9\u0C00-\u0C7F\u0B80-\u0BFF\u0C80-\u0CFF\u0D00-\u0D7F_-]{2,}\s*(?:mandal|village|taluk|block|district|మండలం|మండలంలో|గ్రామం|గ్రామంలో|ఊరు|கிராமம்|வட்டம்|மாவட்டம்|ಗ್ರಾಮ|ತಾಲ್ಲೂಕು|ಜಿಲ್ಲೆ|ഗ്രാമം|പഞ്ചായത്ത്|താലൂക്ക്|ജില്ല))/i,
  /(guntur|vijayawada|tenali|kurnool|kadapa|nellore|chittoor|tirupati|warangal|nalgonda|nizamabad|coimbatore|madurai|thanjavur|tumakuru|mysuru|raichur|palakkad|thrissur|గుంటూరు|విజయవాడ|తెనాలి|కర్నూలు|కడప|నెల్లూరు|తిరుపతి|వరంగల్|నల్గొండ|தஞ்சாவூர்|மதுரை|கோயம்புத்தூர்|तुमकुर|ಮೈಸೂರು|ತುಮಕೂರು|ರಾಯಚೂರು|പാലക്കാട്|തൃശ്ശൂർ)/i,
];

const DISTRICT_DISPLAY = {
  sriSathyaSai: {
    en: 'Sri Sathya Sai district',
    te: 'శ్రీ సత్యసాయి జిల్లా',
    ta: 'ஸ்ரீ சத்ய சாய் மாவட்டம்',
    kn: 'ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ ಜಿಲ್ಲೆ',
    ml: 'ശ്രീ സത്യസായി ജില്ല',
  },
  anantapuramu: {
    en: 'Anantapuramu district',
    te: 'అనంతపురము జిల్లా',
    ta: 'அனந்தபூர் மாவட்டம்',
    kn: 'ಅನಂತಪುರಮು ಜಿಲ್ಲೆ',
    ml: 'അനന്തപുരം ജില്ല',
  },
  anantapurBelt: {
    en: 'Anantapur / Rayalaseema region',
    te: 'అనంతపురం / రాయలసీమ ప్రాంతం',
    ta: 'அனந்தபூர் / ராயலசீமா பகுதி',
    kn: 'ಅನಂತಪುರ / ರಾಯಲಸೀಮಾ ಪ್ರದೇಶ',
    ml: 'അനന്തപുരം / രായലസീമ മേഖല',
  },
};

const CLARIFICATION_CHOICES = {
  en: {
    districtOnly: 'Anantapuramu district (present district)',
    regionBelt: 'Anantapur / Rayalaseema region (Sri Sathya Sai / nearby mandals)',
    otherMandal: 'Specify another mandal or village',
  },
  te: {
    districtOnly: 'ప్రస్తుత అనంతపురము జిల్లా',
    regionBelt: 'అనంతపురం / రాయలసీమ ప్రాంతం (శ్రీ సత్యసాయి జిల్లా వైపు)',
    otherMandal: 'వేరే మండలం లేదా గ్రామం పేరు చెప్తాను',
  },
  ta: {
    districtOnly: 'தற்போதைய அனந்தபூர் மாவட்டம்',
    regionBelt: 'அனந்தபூர் / ராயலசீமா பகுதி (ஸ்ரீ சத்ய சாய் மாவட்டம் அருகில்)',
    otherMandal: 'வேறொரு வட்டம் அல்லது கிராமம் கூறுவேன்',
  },
  kn: {
    districtOnly: 'ಪ್ರಸ್ತುತ ಅನಂತಪುರ ಜಿಲ್ಲೆ',
    regionBelt: 'ಅನಂತಪುರ / ರಾಯಲಸೀಮಾ ಪ್ರದೇಶ (ಶ್ರೀ ಸತ್ಯ ಸಾಯಿ ಜಿಲ್ಲೆ ಕಡೆ)',
    otherMandal: 'ಬೇರೆ ತಾಲ್ಲೂಕು ಅಥವಾ ಗ್ರಾಮ ತಿಳಿಸುತ್ತೇನೆ',
  },
  ml: {
    districtOnly: 'നിലവിലെ അനന്തപുരം ജില്ല',
    regionBelt: 'അനന്തപുരം / രായലസീമ മേഖല (ശ്രീ സത്യസായി ജില്ല ഭാഗം)',
    otherMandal: 'മറ്റൊരു താലൂക്ക് അല്ലെങ്കിൽ ഗ്രാമം പറയാം',
  },
};

export function getAnantapurClarificationOptions(languageId = 'en') {
  const c = CLARIFICATION_CHOICES[languageId] || CLARIFICATION_CHOICES.en;
  return [c.districtOnly, c.regionBelt, c.otherMandal];
}

function resolveFromSingleText(text, languageId, treatFreeTextAsLocation = false) {
  if (!text) return null;
  const langChoice = CLARIFICATION_CHOICES[languageId] || CLARIFICATION_CHOICES.en;

  // 1. Authoritative Sri Sathya Sai district or its constituent mandals (e.g., Dharmavaram)
  const matchedSSSMandal = SRI_SATHYA_SAI_MANDALS.find((m) => m.regex.test(text));
  const explicitSSSDistrict = EXPLICIT_SSS_DISTRICT_REGEX.test(text);
  if (matchedSSSMandal || explicitSSSDistrict) {
    const mandalName = matchedSSSMandal
      ? matchedSSSMandal.label[languageId] || matchedSSSMandal.label.en
      : '';
    const distLabel = DISTRICT_DISPLAY.sriSathyaSai[languageId] || DISTRICT_DISPLAY.sriSathyaSai.en;
    return {
      priority: 4,
      resolved: true,
      isAnantapurAmbiguous: false,
      needsManualLocationAfterClarify: false,
      state: 'Andhra Pradesh',
      district: 'Sri Sathya Sai',
      formerDistrict: 'Anantapuramu',
      reorganizedNote: true,
      mandal: matchedSSSMandal ? matchedSSSMandal.label.en : '',
      mandalLocalized: mandalName,
      regionKey: 'anantapur_scarce_rainfall',
      agroZone: 'Scarce Rainfall Zone (ANGRAU / ICAR-CRIDA)',
      isScarceRainfallBelt: true,
      displayLabel: mandalName ? `${mandalName} (${distLabel})` : distLabel,
    };
  }

  // 2. Explicit present-day Anantapuramu district
  if (ANANTAPUR_DISTRICT_EXPLICIT_REGEX.test(text) || text.includes(langChoice.districtOnly)) {
    const distLabel = DISTRICT_DISPLAY.anantapuramu[languageId] || DISTRICT_DISPLAY.anantapuramu.en;
    return {
      priority: 3,
      resolved: true,
      isAnantapurAmbiguous: false,
      needsManualLocationAfterClarify: false,
      state: 'Andhra Pradesh',
      district: 'Anantapuramu',
      formerDistrict: '',
      reorganizedNote: false,
      mandal: '',
      mandalLocalized: '',
      regionKey: 'anantapur_scarce_rainfall',
      agroZone: 'Scarce Rainfall Zone (ANGRAU / ICAR-CRIDA)',
      isScarceRainfallBelt: true,
      displayLabel: distLabel,
    };
  }

  // 3. Explicit Anantapur / Rayalaseema belt clarification
  if (ANANTAPUR_REGION_EXPLICIT_REGEX.test(text) || text.includes(langChoice.regionBelt)) {
    const beltLabel = DISTRICT_DISPLAY.anantapurBelt[languageId] || DISTRICT_DISPLAY.anantapurBelt.en;
    return {
      priority: 2,
      resolved: true,
      isAnantapurAmbiguous: false,
      needsManualLocationAfterClarify: false,
      state: 'Andhra Pradesh',
      district: '',
      formerDistrict: 'Anantapuramu',
      reorganizedNote: true,
      mandal: '',
      mandalLocalized: '',
      regionKey: 'anantapur_scarce_rainfall',
      agroZone: 'Scarce Rainfall Zone (ANGRAU / ICAR-CRIDA)',
      isScarceRainfallBelt: true,
      displayLabel: beltLabel,
    };
  }

  // 4. Known district / city / mandal pattern or post-clarification free-text mandal
  for (const pat of GENERIC_LOCATION_PATTERNS) {
    const match = text.match(pat);
    if (match) {
      const cleanLoc = match[0]
        .replace(/మండలంలో$/, 'మండలం')
        .replace(/గ్రామంలో$/, 'గ్రామం')
        .trim();
      const stateMatch = /(andhra pradesh|ఆంధ్రప్రదేశ్)/i.test(text)
        ? 'Andhra Pradesh'
        : /(telangana|తెలంగాణ)/i.test(text)
          ? 'Telangana'
          : '';
      return {
        priority: 3,
        resolved: true,
        isAnantapurAmbiguous: false,
        needsManualLocationAfterClarify: false,
        state: stateMatch,
        district: '',
        formerDistrict: '',
        reorganizedNote: false,
        mandal: cleanLoc,
        mandalLocalized: cleanLoc,
        regionKey: 'general_south_india',
        agroZone: '',
        isScarceRainfallBelt: false,
        displayLabel: cleanLoc,
      };
    }
  }

  if (treatFreeTextAsLocation && text.trim().length >= 2 && !ANANTAPUR_REGEX.test(text)) {
    const clean = text.trim();
    return {
      priority: 3,
      resolved: true,
      isAnantapurAmbiguous: false,
      needsManualLocationAfterClarify: false,
      state: '',
      district: '',
      formerDistrict: '',
      reorganizedNote: false,
      mandal: clean,
      mandalLocalized: clean,
      regionKey: 'general_south_india',
      agroZone: '',
      isScarceRainfallBelt: false,
      displayLabel: clean,
    };
  }

  // 5. Bare "Anantapur" without mandal/district/region qualifier
  if (ANANTAPUR_REGEX.test(text)) {
    return {
      priority: 1,
      resolved: false,
      isAnantapurAmbiguous: true,
      needsManualLocationAfterClarify: false,
      state: 'Andhra Pradesh',
      district: '',
      formerDistrict: 'Anantapuramu',
      reorganizedNote: false,
      mandal: '',
      mandalLocalized: '',
      regionKey: 'anantapur_scarce_rainfall',
      agroZone: 'Scarce Rainfall Zone (ANGRAU / ICAR-CRIDA)',
      isScarceRainfallBelt: true,
      displayLabel: 'Anantapur',
    };
  }

  return null;
}

function serializeLocationObj(loc) {
  if (!loc) return '';
  if (typeof loc === 'string') return loc;
  if (typeof loc === 'object') {
    return [loc.village, loc.mandal, loc.district, loc.region, loc.area, loc.state]
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

/**
 * Resolves administrative and agro-climatic context from collected turn strings
 * plus optional explicit location metadata passed alongside a turn.
 *
 * Guarantees:
 * - Dharmavaram always maps to Sri Sathya Sai district (never Anantapuramu).
 * - Confirmed locations are preserved across turns and NEVER overwritten by a
 *   subsequent ambiguous bare "Anantapur" mention.
 */
export function resolveAdministrativeLocation(
  turns = [],
  languageId = 'en',
  explicitLocation = null
) {
  const langChoice = CLARIFICATION_CHOICES[languageId] || CLARIFICATION_CHOICES.en;
  let best = null;
  let awaitingManualAfterClarify = false;

  const considerCandidate = (candidate) => {
    if (!candidate) return;
    if (!best) {
      best = candidate;
      return;
    }
    // Never overwrite any already-resolved location (priority >= 2) with ambiguous bare Anantapur (priority 1)
    if (best.resolved && candidate.isAnantapurAmbiguous) {
      return;
    }
    // Upgrade priority (e.g., ambiguous Anantapur -> Sri Sathya Sai mandal or District; belt -> Sri Sathya Sai mandal)
    if (candidate.priority > best.priority) {
      best = candidate;
    }
  };

  if (explicitLocation) {
    const hasStructuredLoc =
      typeof explicitLocation === 'object' &&
      Boolean(explicitLocation.mandal || explicitLocation.district);
    considerCandidate(
      resolveFromSingleText(serializeLocationObj(explicitLocation), languageId, hasStructuredLoc)
    );
  }

  for (let i = 0; i < turns.length; i += 1) {
    const t = turns[i];
    if (t?.locationContext) {
      const hasStructuredTurnLoc =
        typeof t.locationContext === 'object' &&
        Boolean(t.locationContext.mandal || t.locationContext.district);
      considerCandidate(
        resolveFromSingleText(serializeLocationObj(t.locationContext), languageId, hasStructuredTurnLoc)
      );
    }
    if (t?.collectedSummary && typeof t.collectedSummary === 'object') {
      const sumText = [t.collectedSummary.mandal, t.collectedSummary.district, t.collectedSummary.location]
        .filter(Boolean)
        .join(' ');
      if (sumText) {
        considerCandidate(resolveFromSingleText(sumText, languageId));
      }
    }
    const q = (t?.question || '').trim();
    if (!q) continue;

    if (q === langChoice.otherMandal || q.includes(langChoice.otherMandal)) {
      awaitingManualAfterClarify = true;
      continue;
    }

    const treatFreeText = awaitingManualAfterClarify;
    considerCandidate(resolveFromSingleText(q, languageId, treatFreeText));
    if (treatFreeText && best?.resolved) {
      awaitingManualAfterClarify = false;
    }
  }

  if (awaitingManualAfterClarify && (!best || best.isAnantapurAmbiguous)) {
    return {
      resolved: false,
      isAnantapurAmbiguous: false,
      needsManualLocationAfterClarify: true,
      state: 'Andhra Pradesh',
      district: '',
      formerDistrict: 'Anantapuramu',
      reorganizedNote: false,
      mandal: '',
      mandalLocalized: '',
      regionKey: 'anantapur_scarce_rainfall',
      agroZone: 'Scarce Rainfall Zone (ANGRAU / ICAR-CRIDA)',
      isScarceRainfallBelt: true,
      displayLabel: '',
    };
  }

  if (best) {
    const { priority: _ignoredPriority, ...cleanResult } = best;
    return cleanResult;
  }

  return {
    resolved: false,
    isAnantapurAmbiguous: false,
    needsManualLocationAfterClarify: false,
    state: '',
    district: '',
    formerDistrict: '',
    reorganizedNote: false,
    mandal: '',
    mandalLocalized: '',
    regionKey: 'general_south_india',
    agroZone: '',
    isScarceRainfallBelt: false,
    displayLabel: '',
  };
}

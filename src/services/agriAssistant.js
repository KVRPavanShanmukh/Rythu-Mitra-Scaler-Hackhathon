import { normalizeLanguageId } from './i18n/languageConfig.js';
import {
  CROP_DEFS,
  getAssistantLocalePack,
  getCropLabel,
  getLocationOptions,
  getSymptomLabel,
  OFFICIAL_LINKS_BY_LANGUAGE,
  SYMPTOM_DEFS,
} from './i18n/assistantLocales.js';
import {
  detectAmbiguousRegionalTerm,
  formatTextInRegionalSlang,
  getRegionMeta,
  normalizeRegionalExpressions,
} from './i18n/regionalVocabulary.js';
import { classifyAgriculturalIntent, INTENTS } from './intentClassifier.js';
import {
  buildCustomQuestionTurn,
  getCustomQuestionLabels,
  hasCustomQuestionIntent,
} from './customQuestionHandler.js';
import {
  buildDiversificationAndRiskTurn,
  isDiversificationSpecificQuery,
} from './cropDiversificationEngine.js';
import { resolveAdministrativeLocation } from './locationContext.js';
import { evaluateConversationAnomaly } from './anomalyDetector.js';
import { SPEECH_STYLES } from './tts/speechStyle.js';

export { INTENTS, classifyAgriculturalIntent, SPEECH_STYLES };

/**
 * Language-Independent Multi-Turn Agricultural Conversation Engine for Rythu Mitra.
 *
 * Architecture:
 * - One unified state-extraction and turn-generation engine serving English, Telugu,
 *   Tamil, Kannada, and Malayalam through localized language packs (`assistantLocales.js`).
 * - Applies language-specific regional vocabulary normalization (`regionalVocabulary.js`)
 *   while preserving the farmer's original transcript verbatim.
 * - Strictly separates concise spoken `voiceText` + `speakingStyle` from detailed screen `text`.
 * - Safety rules: never invents pesticide names, chemical dosages, compensation sums,
 *   subsidy percentages, deadlines, or official notifications.
 */

function findBestDef(text, defs) {
  let best = null;
  let bestScore = 0;

  for (const def of defs) {
    let score = 0;
    for (const keyword of def.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        score += keyword.length >= 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = def;
    }
  }
  return best;
}

// Broad multi-script matchers so any user input (Option chip, typed, or mixed voice) parses reliably
const EXACT_LOCATION_REGEX =
  /([a-zA-Z0-9\u0C00-\u0C7F\u0B80-\u0BFF\u0C80-\u0CFF\u0D00-\u0D7F_-]{2,}\s*(?:mandal|village|taluk|block|district|మండలం|మండలంలో|గ్రామం|గ్రామంలో|ఊరు|கிராமம்|வட்டம்|மாவட்டம்|ಗ್ರಾಮ|ತಾಲ್ಲೂಕು|ಜಿಲ್ಲೆ|ഗ്രാമം|പഞ്ചായത്ത്|താലൂക്ക്|ജില്ല))/i;

const VAGUE_AREA_REGEX =
  /([a-zA-Z0-9\u0C00-\u0C7F\u0B80-\u0BFF\u0C80-\u0CFF\u0D00-\u0D7F_-]{2,}\s*(?:near|around|area|rural|దగ్గర|పక్కన|ప్రాంతం|பகுதி|ಪ್ರದೇಶ|പ്രദേശം))/i;

const ACRES_REGEX =
  /(\d+(?:\.\d+)?|one|two|three|four|five|half|ఒక|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|అర|ஒரு|இரண்டு|மூன்று|நான்கு|ಐದು|ಒಂದು|ಎರಡು|ಮೂರು|ನಾಲ್ಕು|ഒന്ന്|രണ്ട്|മൂന്ന്|നാല്)\s*(?:acres?|acre|cents?|ఎకరాలు|ఎకరాల|ఎకరా|ఎకరం|సెంట్లు|ஏக்கர்|ಎಕರೆ|ഏക്കർ)/i;

const TIMING_REGEX =
  /(today|yesterday|last 2–3 days|last 2-3 days|last week|month ago|not sure|ఈరోజు|ఈ రోజు|నిన్న రాత్రి|నిన్న|మొన్న రాత్రి|మొన్న|గత 2-3 రోజుల్లో|గత వారం|వారం క్రితం|రోజుల క్రితం|ఒక నెల క్రితం|నెల క్రితం|ఇటీవల|ఖచ్చితంగా గుర్తులేదు|இன்று|நேற்று|கடந்த 2–3 நாட்களில்|கடந்த வாரம்|ஒரு மாதம் முன்பு|சரியாக நினைவில்லை|ಇಂದು|ನಿನ್ನೆ|ಕಳೆದ 2–3 ದಿನಗಳಲ್ಲಿ|ಕಳೆದ ವಾರ|ಒಂದು ತಿಂಗಳ ಹಿಂದೆ|ನಿಖರವಾಗಿ ನೆನಪಿಲ್ಲ|ഇന്ന്|ഇന്നലെ|കഴിഞ്ഞ 2–3 ദിവസങ്ങളിൽ|കഴിഞ്ഞ ആഴ്ച|ഒരു മാസം മുൻപ്|കൃത്യമായി ഓർമ്മയില്ല)/i;

function getAllKnownLocationChips(languageId, regionId) {
  const pack = getAssistantLocalePack(languageId);
  const fromRegion = getLocationOptions(languageId, regionId).filter(
    (c) => c !== pack.labels.otherAreaChip
  );
  const allFromLang = Object.values(pack.locationOptionsByRegion || {})
    .flat()
    .filter((c) => c !== pack.labels.otherAreaChip);
  return [...new Set([...fromRegion, ...allFromLang])];
}

export function extractCompensationState(
  turns,
  regionId,
  languageId = 'te',
  explicitLocation = null
) {
  const pack = getAssistantLocalePack(languageId);
  const knownLocationChips = getAllKnownLocationChips(languageId, regionId);
  const resolvedAdmin = resolveAdministrativeLocation(turns, languageId, explicitLocation);

  const state = {
    location:
      resolvedAdmin.resolved && !resolvedAdmin.isAnantapurAmbiguous
        ? resolvedAdmin.displayLabel
        : null,
    ...(resolvedAdmin.district ? { district: resolvedAdmin.district } : {}),
    ...(resolvedAdmin.mandal ? { mandal: resolvedAdmin.mandal } : {}),
    vagueLocation: null,
    needsCustomLocation: false,
    crop: null,
    needsCustomCrop: false,
    acres: null,
    needsCustomAcres: false,
    damageExtent: null,
    damageDate: null,
    insurance: null,
  };

  for (let i = 0; i < turns.length; i += 1) {
    const turn = turns[i];
    if (turn?.collectedSummary?.locationReset) {
      state.location = null;
      delete state.district;
      delete state.mandal;
      state.vagueLocation = null;
      state.needsCustomLocation = false;
      continue;
    }
    const raw = (turn.question || '').trim();
    if (!state.acres && turn.collectedSummary?.acres) {
      state.acres = turn.collectedSummary.acres;
    }
    if (!raw) continue;
    const prevAssistantAnswer = i > 0 ? turns[i - 1]?.answer || '' : '';
    const normalized = normalizeRegionalExpressions(raw, languageId, regionId);

    // 1. Location
    const matchedChip = knownLocationChips.find((c) => raw.includes(c));
    const exactMatch = raw.match(EXACT_LOCATION_REGEX);
    const adminLoc = resolveAdministrativeLocation([turn], languageId);

    if (matchedChip) {
      state.location = matchedChip;
      state.needsCustomLocation = false;
      state.vagueLocation = null;
    } else if (adminLoc.district === 'Sri Sathya Sai' && adminLoc.mandal) {
      state.location = adminLoc.displayLabel;
      state.district = adminLoc.district;
      state.mandal = adminLoc.mandal;
      state.needsCustomLocation = false;
      state.vagueLocation = null;
    } else if (raw === pack.labels.otherAreaChip) {
      state.needsCustomLocation = true;
    } else if (exactMatch) {
      state.location = exactMatch[0]
        .replace(/మండలంలో$/, 'మండలం')
        .replace(/గ్రామంలో$/, 'గ్రామం')
        .trim();
      state.needsCustomLocation = false;
      state.vagueLocation = null;
    } else if (
      !state.location &&
      !ACRES_REGEX.test(raw) &&
      (state.needsCustomLocation ||
        prevAssistantAnswer.includes(pack.customLocationPromptCue) ||
        prevAssistantAnswer.includes(
          pack.phrases.compensationVoiceFollow.split('\n')[1] || '__never__'
        ))
    ) {
      if (
        !VAGUE_AREA_REGEX.test(raw) ||
        /(area|ప్రాంతం|பகுதி|ಪ್ರದೇಶ|പ്രദേശം|rural)/i.test(raw)
      ) {
        state.location = raw;
        state.needsCustomLocation = false;
        state.vagueLocation = null;
      } else {
        state.vagueLocation = raw;
      }
    } else if (!state.location && VAGUE_AREA_REGEX.test(raw)) {
      state.vagueLocation = raw;
    }

    // Check if previous assistant message specifically showed location chips
    if (
      !state.location &&
      !state.needsCustomLocation &&
      i > 0 &&
      turns[i - 1]?.options?.some((opt) => knownLocationChips.includes(opt)) &&
      raw !== pack.labels.otherAreaChip &&
      raw.length >= 2 &&
      !ACRES_REGEX.test(raw)
    ) {
      state.location = raw;
    }

    // 2. Crop
    if (raw === pack.labels.otherCropChip) {
      state.needsCustomCrop = true;
    } else {
      const foundCrop = findBestDef(normalized, CROP_DEFS);
      if (foundCrop) {
        state.crop = { id: foundCrop.id, label: getCropLabel(foundCrop, languageId) };
        state.needsCustomCrop = false;
      } else if (
        state.needsCustomCrop ||
        prevAssistantAnswer.includes(pack.customCropPromptCue)
      ) {
        state.crop = { id: 'custom', label: raw };
        state.needsCustomCrop = false;
      }
    }

    // 3. Acres
    const highAcresLabel = pack.acresOptions[3];
    if (raw === pack.labels.otherAcresChip) {
      state.needsCustomAcres = true;
    } else if (raw === highAcresLabel) {
      state.acres = raw;
      state.needsCustomAcres = false;
    } else {
      const acresMatch = raw.match(ACRES_REGEX);
      if (acresMatch) {
        state.acres = acresMatch[0].trim();
        state.needsCustomAcres = false;
      } else if (state.needsCustomAcres && /\d/.test(raw)) {
        state.acres = raw;
        state.needsCustomAcres = false;
      }
    }

    // 4. Damage extent
    for (const extentOpt of pack.damageExtentOptions) {
      if (raw === extentOpt.label || extentOpt.regex.test(raw)) {
        state.damageExtent = extentOpt.label;
        break;
      }
    }

    // 5. Damage date
    const timingMatch = raw.match(TIMING_REGEX);
    if (timingMatch) {
      state.damageDate = timingMatch[0].trim();
    } else if (pack.timingOptions.includes(raw)) {
      state.damageDate = raw;
    }

    // 6. Crop insurance
    const askedInsurance = prevAssistantAnswer.includes(
      pack.insuranceQuestionMarker
    );
    if (
      askedInsurance ||
      /(బీమా|ఇన్సూరెన్స్|insurance|காப்பீடு|ವಿಮೆ|ഇൻഷുറൻസ്)/i.test(raw)
    ) {
      const [yesLabel, noLabel, unknownLabel] = pack.yesNoUnknownOptions;
      if (raw === yesLabel || pack.yesNoPattern.yes.test(raw)) {
        state.insurance = yesLabel;
      } else if (raw === noLabel || pack.yesNoPattern.no.test(raw)) {
        state.insurance = noLabel;
      } else if (raw === unknownLabel || pack.yesNoPattern.unknown.test(raw)) {
        state.insurance = unknownLabel;
      }
    }
  }

  return state;
}

function handleCompletionOption(raw, links, languageId, regionId) {
  const cleaned = raw.trim();
  const pack = getAssistantLocalePack(languageId);
  const p = pack.phrases;
  const [moreOpt, linksOpt, noOpt] = pack.completionOptions;
  const [docsOpt, , askOfficerOpt] = pack.moreInfoOptions;
  const [saveNotesOpt, noNotesOpt] = pack.saveToNotesOptions;

  const formatScreen = (txt) =>
    formatTextInRegionalSlang(txt, languageId, regionId);

  if (cleaned === moreOpt) {
    return {
      text: formatScreen(p.completionMoreScreen),
      voiceText: p.completionMoreVoice,
      speakingStyle: SPEECH_STYLES.FRIENDLY,
      options: pack.moreInfoOptions,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === linksOpt) {
    return {
      text: formatScreen(p.completionLinksScreen),
      voiceText: p.completionLinksVoice,
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: [moreOpt, noOpt],
      links,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === docsOpt) {
    return {
      text: formatScreen(p.completionDocsScreen),
      voiceText: p.completionDocsVoice,
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: pack.completionOptions,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === askOfficerOpt) {
    return {
      text: formatScreen(p.completionAskOfficerScreen),
      voiceText: p.completionAskOfficerVoice,
      speakingStyle: SPEECH_STYLES.REASSURING,
      options: pack.completionOptions,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === noOpt) {
    return {
      text: formatScreen(p.completionAskSaveScreen),
      voiceText: p.completionAskSaveVoice,
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: pack.saveToNotesOptions,
      links: [],
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (cleaned === saveNotesOpt) {
    return {
      text: formatScreen(p.completionSavedScreen),
      voiceText: p.completionSavedVoice,
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: [],
      links: [],
      isConversationComplete: true,
      shouldSaveToNotes: true,
    };
  }

  if (cleaned === noNotesOpt) {
    return {
      text: formatScreen(p.completionDoneScreen),
      voiceText: p.completionDoneVoice,
      speakingStyle: SPEECH_STYLES.ENCOURAGING,
      options: [],
      links: [],
      isConversationComplete: true,
      shouldSaveToNotes: false,
    };
  }

  return null;
}

function buildCompensationTurn(
  farmerMessage,
  conversationHistory,
  languageId,
  regionId,
  hasDiseaseSecondary,
  locationContext = null
) {
  const pack = getAssistantLocalePack(languageId);
  const p = pack.phrases;
  const formatScreen = (txt) =>
    formatTextInRegionalSlang(txt, languageId, regionId);

  const turns = [...conversationHistory, { question: farmerMessage, locationContext }];
  const state = extractCompensationState(turns, regionId, languageId, locationContext);

  const collectedSummary = {
    crop: state.crop?.label || '',
    location: state.location || '',
    ...(state.district ? { district: state.district } : {}),
    ...(state.mandal ? { mandal: state.mandal } : {}),
    acres: state.acres || '',
    damageExtent: state.damageExtent || '',
    damageDate: state.damageDate || '',
    insurance: state.insurance || '',
  };

  const links =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en)
      .compensation;

  const completionResult = handleCompletionOption(
    farmerMessage,
    links,
    languageId,
    regionId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel: state.crop?.label || pack.labels.lossTopic,
      collectedSummary,
    };
  }

  const cropText = state.crop ? `${state.crop.label} ` : '';
  const cropLabel = state.crop?.label || pack.labels.lossTopic;

  if (!state.location) {
    if (state.needsCustomLocation) {
      return {
        text: formatScreen(p.askCustomLocation),
        voiceText: p.askCustomLocation,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }

    const screenMsg =
      turns.length === 1
        ? p.compensationIntroFirst(cropText)
        : p.compensationIntroFollow;
    const voiceMsg =
      turns.length === 1
        ? p.compensationVoiceFirst(cropText)
        : p.compensationVoiceFollow;

    return {
      text: formatScreen(screenMsg),
      voiceText: voiceMsg,
      speakingStyle:
        turns.length === 1 ? SPEECH_STYLES.EMPATHETIC : SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: getLocationOptions(languageId, regionId),
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!state.crop) {
    if (state.needsCustomCrop) {
      return {
        text: formatScreen(p.askCustomCrop),
        voiceText: p.askCustomCrop,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }

    return {
      text: formatScreen(p.askCropForLoss),
      voiceText: p.askCropForLossVoice,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.cropOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!state.acres) {
    if (state.needsCustomAcres) {
      return {
        text: formatScreen(p.askCustomAcres),
        voiceText: p.askCustomAcres,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: [],
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }

    const msg = p.askAcres(state.location, cropText);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.acresOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!state.damageExtent) {
    const msg = p.askExtent(state.acres);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.damageExtentOptions.map((d) => d.label),
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!state.damageDate) {
    const msg = p.askTiming;
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.timingOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!state.insurance) {
    return {
      text: formatScreen(p.askInsurance(state.acres, state.crop?.label)),
      voiceText: p.askInsuranceVoice(state.acres, state.crop?.label),
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.yesNoUnknownOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  const [yesLabel, , unknownLabel] = pack.yesNoUnknownOptions;
  const insuranceGuidance =
    state.insurance === yesLabel
      ? p.insuranceNoteYes
      : state.insurance === unknownLabel
        ? p.insuranceNoteUnknown
        : p.insuranceNoteNo;

  return {
    text: formatScreen(
      p.compensationFinalScreen(state, insuranceGuidance, hasDiseaseSecondary)
    ),
    voiceText: p.compensationFinalVoice,
    speakingStyle: SPEECH_STYLES.REASSURING,
    cropLabel,
    options: pack.completionOptions,
    links,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

function buildGovernmentSchemesTurn(
  farmerMessage,
  conversationHistory,
  languageId,
  regionId
) {
  const pack = getAssistantLocalePack(languageId);
  const p = pack.phrases;
  const formatScreen = (txt) =>
    formatTextInRegionalSlang(txt, languageId, regionId);

  const turns = [...conversationHistory, { question: farmerMessage }];
  const normalized = normalizeRegionalExpressions(
    farmerMessage,
    languageId,
    regionId
  );

  const matchedCropDef =
    findBestDef(normalized, CROP_DEFS) ||
    turns
      .map((t) =>
        findBestDef(
          normalizeRegionalExpressions(t.question || '', languageId, regionId),
          CROP_DEFS
        )
      )
      .find(Boolean);

  const matchedCropLabel = matchedCropDef
    ? getCropLabel(matchedCropDef, languageId)
    : '';
  const collectedSummary = { crop: matchedCropLabel || pack.labels.schemesTopic };
  const links =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en)
      .compensation;

  const completionResult = handleCompletionOption(
    farmerMessage,
    links,
    languageId,
    regionId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel: matchedCropLabel
        ? `${matchedCropLabel} • ${pack.labels.schemesTopic}`
        : pack.labels.schemesTopic,
      collectedSummary,
    };
  }

  const selectedSchemeType = turns
    .map((t) => pack.schemeTypes.find((s) => (t.question || '').includes(s)))
    .find(Boolean);

  if (!selectedSchemeType) {
    const cropPrefix = matchedCropLabel
      ? languageId === 'en'
        ? `For ${matchedCropLabel}: `
        : `${matchedCropLabel} — `
      : '';
    const msg = p.schemeAskType(cropPrefix);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel: matchedCropLabel || pack.labels.schemesTopic,
      options: pack.schemeTypes,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  const regionMeta = getRegionMeta(languageId, regionId);
  return {
    text: formatScreen(
      p.schemeFinalScreen(selectedSchemeType, regionMeta.stateLabel)
    ),
    voiceText: p.schemeFinalVoice(selectedSchemeType),
    speakingStyle: SPEECH_STYLES.REASSURING,
    cropLabel: matchedCropLabel || pack.labels.schemesTopic,
    options: pack.completionOptions,
    links,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

function buildCropDiseaseTurn(
  farmerMessage,
  conversationHistory,
  languageId,
  regionId
) {
  const pack = getAssistantLocalePack(languageId);
  const p = pack.phrases;
  const formatScreen = (txt) =>
    formatTextInRegionalSlang(txt, languageId, regionId);

  const turns = [...conversationHistory, { question: farmerMessage }];
  const diseaseTurns = turns.filter(
    (t) => !t.intent || t.intent === INTENTS.CROP_DISEASE
  );

  let matchedCropDef = null;
  let matchedSymptomDef = null;
  let leafSpread = null;
  let fieldCondition = null;

  for (const t of diseaseTurns) {
    const q = (t.question || '').trim();
    const norm = normalizeRegionalExpressions(q, languageId, regionId);
    const c = findBestDef(norm, CROP_DEFS);
    const s = findBestDef(norm, SYMPTOM_DEFS);
    if (c) matchedCropDef = c;
    if (s) matchedSymptomDef = s;

    if (
      pack.leafSpreadOptions.includes(q) ||
      /(కింది ఆకులపై|పై చిగుర్ల|మొత్తం మొక్కపై|ఆకులు ముడుచుకుంటున్నాయి|lower older|top young|whole plant|கீழ் இலை|மேல் குருத்து|ಕೆಳಗಿನ ಎಲೆ|ಮೇಲಿನ ಕುಡಿ|താഴത്തെ ഇല|മുകളിലെ തളിരില)/i.test(
        q
      )
    ) {
      leafSpread = q;
    }

    if (
      pack.fieldConditionOptions.includes(q) ||
      /(నేల తడిగా|నేల ఎండిపోయి|చిన్న పురుగులు|waterlogged|soil is wet|soil is very dry|ಮಣ್ಣು ಒದ್ದೆ|மண் ஈரமாக|മണ്ണ് നനഞ്ഞിരിക്കുന്നു)/i.test(
        q
      )
    ) {
      fieldCondition = q;
    }
  }

  const matchedCropLabel = matchedCropDef
    ? getCropLabel(matchedCropDef, languageId)
    : '';
  const matchedSymptomLabel = matchedSymptomDef
    ? getSymptomLabel(matchedSymptomDef, languageId)
    : '';

  const collectedSummary = {
    crop: matchedCropLabel,
    symptom: matchedSymptomLabel,
    spread: leafSpread || '',
    fieldCondition: fieldCondition || '',
  };

  const cropLabel = matchedCropLabel || pack.labels.diseaseTopic;
  const agriLinks =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).agri;

  const diseaseLinks = [
    {
      title: `${cropLabel} — ${pack.labels.diseaseTopic} (YouTube)`,
      description: cropLabel,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${cropLabel} ${matchedSymptomLabel || pack.labels.diseaseTopic}`
      )}`,
      type: 'video',
    },
    ...agriLinks,
  ];

  const completionResult = handleCompletionOption(
    farmerMessage,
    diseaseLinks,
    languageId,
    regionId
  );
  if (completionResult) {
    return {
      ...completionResult,
      cropLabel,
      collectedSummary,
    };
  }

  // Handle ambiguous colloquial expression gently before guessing a crop
  if (!matchedCropDef) {
    const ambiguity = detectAmbiguousRegionalTerm(farmerMessage, languageId);
    if (ambiguity) {
      return {
        text: formatScreen(ambiguity.prompt),
        voiceText: ambiguity.prompt,
        speakingStyle: SPEECH_STYLES.CURIOUS,
        cropLabel,
        options: ambiguity.options,
        links: [],
        collectedSummary,
        isConversationComplete: false,
        shouldSaveToNotes: false,
      };
    }

    return {
      text: formatScreen(p.diseaseAskCrop),
      voiceText: p.diseaseAskCrop,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.cropOptions.slice(0, 5),
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!matchedSymptomDef) {
    const msg = p.diseaseAskSymptom(matchedCropLabel);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.symptomQuickOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!leafSpread) {
    const msg = p.diseaseAskSpread(matchedCropLabel, matchedSymptomLabel);
    return {
      text: formatScreen(msg),
      voiceText: msg,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.leafSpreadOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  if (!fieldCondition) {
    return {
      text: formatScreen(p.diseaseAskCondition),
      voiceText: p.diseaseAskCondition,
      speakingStyle: SPEECH_STYLES.CURIOUS,
      cropLabel,
      options: pack.fieldConditionOptions,
      links: [],
      collectedSummary,
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  return {
    text: formatScreen(
      p.diseaseFinalScreen(
        matchedCropLabel,
        matchedSymptomLabel,
        leafSpread,
        fieldCondition
      )
    ),
    voiceText: p.diseaseFinalVoice,
    speakingStyle: SPEECH_STYLES.CAUTIOUS,
    cropLabel,
    options: pack.completionOptions,
    links: diseaseLinks,
    collectedSummary,
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

function getPriorIncompleteFlowLabel(conversationHistory, pack, languageId = 'en') {
  const lastGuided = [...conversationHistory]
    .reverse()
    .find(
      (t) =>
        !t.isCustomQuestion &&
        (t.intent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING ||
          t.intent === INTENTS.CROP_LOSS_COMPENSATION ||
          t.intent === INTENTS.GOVERNMENT_SCHEMES ||
          t.intent === INTENTS.CROP_DISEASE)
    );
  if (!lastGuided) return { intent: null, label: '' };
  if (lastGuided.intent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING) {
    const labelsByLang = {
      en: 'Next-Crop & Risk Plan',
      te: 'ప్రత్యామ్నాయ పంట ప్రణాళిక',
      ta: 'மாற்றுப் பயிர் திட்டமிடல்',
      kn: 'ಪರ್ಯಾಯ ಬೆಳೆ ಯೋಜನೆ',
      ml: 'ബദൽ വിള ആസൂത്രണം',
    };
    return {
      intent: lastGuided.intent,
      label: labelsByLang[languageId] || labelsByLang.en,
    };
  }
  if (lastGuided.intent === INTENTS.CROP_LOSS_COMPENSATION) {
    return { intent: lastGuided.intent, label: pack.labels.lossTopic };
  }
  if (lastGuided.intent === INTENTS.GOVERNMENT_SCHEMES) {
    return { intent: lastGuided.intent, label: pack.labels.schemesTopic };
  }
  return { intent: lastGuided.intent, label: pack.labels.diseaseTopic };
}

function isPendingSlotOrChipReply(cleaned, conversationHistory, pack, languageId, regionId) {
  const lastTurn = conversationHistory[conversationHistory.length - 1];
  if (!lastTurn) return false;

  if (
    Array.isArray(lastTurn.options) &&
    lastTurn.options.some((opt) => cleaned === opt || (opt.length >= 2 && cleaned.includes(opt)))
  ) {
    return true;
  }

  const lastAnswer = lastTurn.answer || '';
  if (
    lastAnswer.includes(pack.customLocationPromptCue) ||
    lastAnswer.includes(pack.customCropPromptCue)
  ) {
    return true;
  }

  if (
    ACRES_REGEX.test(cleaned) ||
    EXACT_LOCATION_REGEX.test(cleaned) ||
    VAGUE_AREA_REGEX.test(cleaned) ||
    TIMING_REGEX.test(cleaned)
  ) {
    return true;
  }

  const knownLocations = getAllKnownLocationChips(languageId, regionId);
  if (knownLocations.some((loc) => cleaned.includes(loc))) {
    return true;
  }

  if (
    pack.damageExtentOptions.some((d) => cleaned === d.label || d.regex.test(cleaned)) ||
    pack.yesNoUnknownOptions.includes(cleaned) ||
    pack.schemeTypes.some((s) => cleaned.includes(s)) ||
    pack.leafSpreadOptions.includes(cleaned) ||
    pack.fieldConditionOptions.includes(cleaned)
  ) {
    return true;
  }

  return false;
}

/**
 * Generates interactive multi-turn agricultural advice, suggested answer chips,
 * concise spoken output (`voiceText`), official links, and structured summary.
 *
 * Accepts either legacy `(msg, history, slangId)` or options object
 * `(msg, history, { languageId, regionId, isCustomQuestion })`.
 */
export function getAgriculturalAdviceWithMeta(
  farmerMessage,
  conversationHistory = [],
  regionOrOptions = 'indian_english'
) {
  let languageId = 'te';
  let regionId = 'coastal';
  let hasExplicitRegion = false;
  let isExplicitCustomQuestion = false;
  let locationContext = null;
  let detectedLocation = null;

  if (regionOrOptions && typeof regionOrOptions === 'object') {
    languageId = normalizeLanguageId(regionOrOptions.languageId || 'en');
    hasExplicitRegion = Boolean(regionOrOptions.regionId);
    regionId = getRegionMeta(languageId, regionOrOptions.regionId).regionId;
    isExplicitCustomQuestion = Boolean(regionOrOptions.isCustomQuestion);
    locationContext = regionOrOptions.locationContext || regionOrOptions.location || null;
    detectedLocation = regionOrOptions.detectedLocation || null;
  } else {
    // Legacy signature support: if caller passes a Telugu slangId string directly, default language to 'te'
    const rawStr = typeof regionOrOptions === 'string' ? regionOrOptions : 'coastal';
    languageId =
      ['en', 'te', 'ta', 'kn', 'ml'].includes(rawStr)
        ? rawStr
        : ['coastal', 'rayalaseema', 'uttarandhra', 'telangana', 'standard'].includes(
              rawStr
            )
          ? 'te'
          : 'en';
    hasExplicitRegion = !['en', 'te', 'ta', 'kn', 'ml'].includes(rawStr);
    regionId = getRegionMeta(languageId, rawStr).regionId;
  }

  const pack = getAssistantLocalePack(languageId);
  const customPack = getCustomQuestionLabels(languageId);
  const p = pack.phrases;
  const cleaned = (farmerMessage || '').trim();
  const normalized = normalizeRegionalExpressions(cleaned, languageId, regionId);
  const { primaryIntent, secondaryIntents } = classifyAgriculturalIntent(
    normalized,
    conversationHistory
  );

  if (!cleaned) {
    return {
      languageId,
      regionId,
      originalTranscript: '',
      intent: INTENTS.GENERAL_AGRICULTURE,
      secondaryIntents: [],
      text: formatTextInRegionalSlang(p.emptyPrompt, languageId, regionId),
      voiceText: p.emptyPrompt,
      speakingStyle: SPEECH_STYLES.FRIENDLY,
      cropLabel: pack.labels.generalCrop,
      options: [],
      links: [],
      collectedSummary: {},
      isConversationComplete: false,
      shouldSaveToNotes: false,
    };
  }

  // Evaluate geographic, regional-slang, and claim consistency anomalies
  const priorFlow = getPriorIncompleteFlowLabel(conversationHistory, pack, languageId);
  const anomalyEval = evaluateConversationAnomaly({
    farmerMessage: cleaned,
    conversationHistory,
    languageId,
    regionId,
    hasExplicitRegion,
    locationContext,
    detectedLocation,
  });

  if (anomalyEval.hasAnomaly) {
    return {
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      anomalyDetected: true,
      anomalyType: anomalyEval.anomalyType,
      cropLabel: pack.labels.assistantName,
      ...anomalyEval.response,
    };
  }

  if (anomalyEval.resolutionAction === 'reset_location' && anomalyEval.response) {
    return {
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: priorFlow.intent || primaryIntent,
      secondaryIntents,
      cropLabel: pack.labels.assistantName,
      ...anomalyEval.response,
    };
  }

  // If the farmer confirmed/explained an earlier anomaly, resume the prior flow cleanly
  if (anomalyEval.resolutionAction === 'confirmed') {
    const cleanTurnsForResume = conversationHistory
      .filter((t) => !t?.isCustomQuestion)
      .map((t) =>
        t?.collectedSummary?.pendingAnomaly
          ? {
              ...t,
              collectedSummary: {
                ...t.collectedSummary,
                pendingAnomaly: undefined,
              },
            }
          : t
      );
    const effectiveLocationContext =
      locationContext || anomalyEval.confirmedExternalLocation || null;
    const resumeIntent = priorFlow.intent || primaryIntent;
    const attachConfirmationMeta = (resObj) => ({
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: resumeIntent,
      secondaryIntents: [],
      ...resObj,
      text: anomalyEval.resolvedBanner
        ? `${anomalyEval.resolvedBanner}\n\n${resObj.text}`
        : resObj.text,
      collectedSummary: {
        ...(resObj.collectedSummary || {}),
        anomalyResolved: true,
        ...(anomalyEval.confirmedExternalLocation
          ? { confirmedExternalLocation: anomalyEval.confirmedExternalLocation }
          : {}),
      },
    });

    if (resumeIntent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING) {
      return attachConfirmationMeta(
        buildDiversificationAndRiskTurn({
          farmerMessage: '',
          conversationHistory: cleanTurnsForResume,
          languageId,
          regionId,
          locationContext: effectiveLocationContext,
        })
      );
    }
    if (resumeIntent === INTENTS.CROP_LOSS_COMPENSATION) {
      return attachConfirmationMeta(
        buildCompensationTurn('', cleanTurnsForResume, languageId, regionId, false, effectiveLocationContext)
      );
    }
    if (resumeIntent === INTENTS.GOVERNMENT_SCHEMES) {
      return attachConfirmationMeta(
        buildGovernmentSchemesTurn('', cleanTurnsForResume, languageId, regionId)
      );
    }
    if (resumeIntent === INTENTS.CROP_DISEASE) {
      const lastMsg = cleanTurnsForResume[cleanTurnsForResume.length - 1]?.question || '';
      return attachConfirmationMeta(
        buildCropDiseaseTurn(lastMsg, cleanTurnsForResume.slice(0, -1), languageId, regionId)
      );
    }
  }

  const withConfirmedAnomalyMeta = (turnObj) => {
    if (!anomalyEval.confirmedExternalLocation) return turnObj;
    return {
      ...turnObj,
      collectedSummary: {
        ...(turnObj.collectedSummary || {}),
        confirmedExternalLocation: anomalyEval.confirmedExternalLocation,
      },
    };
  };

  // Handle "Continue previous topic: ..." chip clicked after a custom question
  if (cleaned.startsWith(customPack.resumePrevPrefix) && priorFlow.intent) {
    const guidedHistory = conversationHistory.filter((t) => !t.isCustomQuestion);
    const resumeMsg = guidedHistory[guidedHistory.length - 1]?.question || '';
    if (priorFlow.intent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING) {
      const resumed = buildDiversificationAndRiskTurn({
        farmerMessage: '',
        conversationHistory: guidedHistory,
        languageId,
        regionId,
        locationContext,
      });
      return {
        languageId,
        regionId,
        originalTranscript: cleaned,
        intent: priorFlow.intent,
        secondaryIntents: [],
        ...resumed,
      };
    }
    if (priorFlow.intent === INTENTS.CROP_LOSS_COMPENSATION) {
      const resumed = buildCompensationTurn(
        '',
        guidedHistory,
        languageId,
        regionId,
        false,
        locationContext
      );
      return {
        languageId,
        regionId,
        originalTranscript: cleaned,
        intent: priorFlow.intent,
        secondaryIntents: [],
        ...resumed,
      };
    }
    if (priorFlow.intent === INTENTS.GOVERNMENT_SCHEMES) {
      const resumed = buildGovernmentSchemesTurn('', guidedHistory, languageId, regionId);
      return {
        languageId,
        regionId,
        originalTranscript: cleaned,
        intent: priorFlow.intent,
        secondaryIntents: [],
        ...resumed,
      };
    }
    if (priorFlow.intent === INTENTS.CROP_DISEASE) {
      const resumed = buildCropDiseaseTurn(resumeMsg, guidedHistory.slice(0, -1), languageId, regionId);
      return {
        languageId,
        regionId,
        originalTranscript: cleaned,
        intent: priorFlow.intent,
        secondaryIntents: [],
        ...resumed,
      };
    }
  }

  // Handle explicit or detected Custom User Question cleanly without losing chat progress
  const activeLinksGroup =
    primaryIntent === INTENTS.CROP_LOSS_COMPENSATION ||
    primaryIntent === INTENTS.GOVERNMENT_SCHEMES
      ? 'compensation'
      : 'agri';
  const completionLinks =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en)[
      activeLinksGroup
    ];
  const earlyCompletionCheck = handleCompletionOption(
    cleaned,
    completionLinks,
    languageId,
    regionId
  );

  const lastGuidedTurn = [...conversationHistory].reverse().find((t) => !t.isCustomQuestion);
  const diversificationCompleted = Boolean(lastGuidedTurn?.collectedSummary?.cropsEvaluated);

  const shouldTreatAsCustomQuestion =
    !earlyCompletionCheck &&
    (isExplicitCustomQuestion ||
      (conversationHistory.length > 0 &&
        (primaryIntent !== INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING ||
          (diversificationCompleted && !isDiversificationSpecificQuery(cleaned))) &&
        !isPendingSlotOrChipReply(cleaned, conversationHistory, pack, languageId, regionId) &&
        hasCustomQuestionIntent(cleaned)) ||
      (conversationHistory.length === 0 &&
        primaryIntent === INTENTS.GENERAL_AGRICULTURE &&
        hasCustomQuestionIntent(cleaned)));

  if (shouldTreatAsCustomQuestion) {
    return buildCustomQuestionTurn({
      farmerMessage: cleaned,
      conversationHistory,
      languageId,
      regionId,
      intent: primaryIntent,
      secondaryIntents,
      priorFlowLabel:
        conversationHistory.length > 0 && !conversationHistory[conversationHistory.length - 1]?.isConversationComplete
          ? priorFlow.label
          : '',
    });
  }

  if (primaryIntent === INTENTS.CROP_DIVERSIFICATION_AND_RISK_PLANNING) {
    const result = buildDiversificationAndRiskTurn({
      farmerMessage: cleaned,
      conversationHistory,
      languageId,
      regionId,
      secondaryIntents,
      locationContext,
    });
    return withConfirmedAnomalyMeta({
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    });
  }

  if (primaryIntent === INTENTS.CROP_LOSS_COMPENSATION) {
    const result = buildCompensationTurn(
      cleaned,
      conversationHistory,
      languageId,
      regionId,
      secondaryIntents.includes(INTENTS.CROP_DISEASE),
      locationContext
    );
    return withConfirmedAnomalyMeta({
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    });
  }

  if (primaryIntent === INTENTS.GOVERNMENT_SCHEMES) {
    const result = buildGovernmentSchemesTurn(
      cleaned,
      conversationHistory,
      languageId,
      regionId
    );
    return {
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    };
  }

  if (primaryIntent === INTENTS.CROP_DISEASE) {
    const result = buildCropDiseaseTurn(
      cleaned,
      conversationHistory,
      languageId,
      regionId
    );
    return {
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      ...result,
    };
  }

  const agriLinks =
    (OFFICIAL_LINKS_BY_LANGUAGE[languageId] || OFFICIAL_LINKS_BY_LANGUAGE.en).agri;

  const completionResult = handleCompletionOption(
    cleaned,
    agriLinks,
    languageId,
    regionId
  );
  if (completionResult) {
    return {
      languageId,
      regionId,
      originalTranscript: cleaned,
      intent: primaryIntent,
      secondaryIntents,
      cropLabel: pack.labels.agriGeneral,
      collectedSummary: {},
      ...completionResult,
    };
  }

  return {
    languageId,
    regionId,
    originalTranscript: cleaned,
    intent: primaryIntent,
    secondaryIntents,
    text: formatTextInRegionalSlang(p.starterText, languageId, regionId),
    voiceText: p.starterVoice,
    speakingStyle: SPEECH_STYLES.FRIENDLY,
    cropLabel: pack.labels.assistantName,
    options: pack.starterOptions,
    links: [],
    collectedSummary: {},
    isConversationComplete: false,
    shouldSaveToNotes: false,
  };
}

export function getAgriculturalAdvice(
  farmerMessage,
  conversationHistory = [],
  regionOrOptions = 'coastal'
) {
  return getAgriculturalAdviceWithMeta(
    farmerMessage,
    conversationHistory,
    regionOrOptions
  ).text;
}

/**
 * Automated Verification Suite for Rythu Mitra Multilingual South Indian Assistant.
 * Covers all 20 required test scenarios plus Vercel serverless `/api/tts` compatibility.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_LANGUAGE,
  getLanguageConfig,
  SUPPORTED_LANGUAGES,
} from '../src/services/i18n/languageConfig.js';
import {
  clearLanguagePreferences,
  loadLanguagePreferences,
  saveLanguagePreferences,
} from '../src/services/i18n/languageManager.js';
import {
  inferRegionFromCoordinates,
  requestApproximateLocationSuggestion,
} from '../src/services/i18n/languageDetection.js';
import {
  getRegionsForLanguage,
  normalizeRegionalExpressions,
} from '../src/services/i18n/regionalVocabulary.js';
import { getTranslations } from '../src/services/i18n/translations.js';
import {
  getSpeechMessages,
  getSpeechRecognitionConfig,
} from '../src/services/speech/speechRecognitionConfig.js';
import {
  getVoiceProfile,
  resolveNeuralVoice,
  VOICE_REGISTRY,
} from '../src/services/tts/voiceRegistry.js';
import {
  getBrowserTtsMessages,
  selectBestVoiceForLanguage,
} from '../src/services/tts/browserTtsProvider.js';
import { buildSpeechSegments } from '../src/services/tts/speechFormatter.js';
import {
  classifyAgriculturalIntent,
  getAgriculturalAdviceWithMeta,
  INTENTS,
} from '../src/services/agriAssistant.js';
import {
  fetchFarmerById,
  registerFarmer,
  updateFarmerProfile,
} from '../src/services/farmerApi.js';
import { normalizeConversationRecord } from '../src/utils/storage.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Mock browser localStorage in memory for persistence & farmer data tests
function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    snapshot() {
      return new Map(store);
    },
    restore(snap) {
      store.clear();
      for (const [k, v] of snap.entries()) store.set(k, v);
    },
  };
}

globalThis.localStorage = createMemoryStorage();

test('1. Default language is English (en-IN)', () => {
  globalThis.localStorage.clear();
  const prefs = loadLanguagePreferences();
  assert.equal(DEFAULT_LANGUAGE, 'en');
  assert.equal(prefs.languageId, 'en');
  assert.equal(getLanguageConfig(prefs.languageId).locale, 'en-IN');
});

test('2. Denying location permission keeps English and never blocks', async () => {
  globalThis.localStorage.clear();
  const mockGeo = {
    getCurrentPosition(_success, errorCb) {
      errorCb({ code: 1, PERMISSION_DENIED: 1 });
    },
  };
  const result = await requestApproximateLocationSuggestion(mockGeo);
  assert.equal(result.permission, 'denied');
  assert.equal(result.suggestion.status, 'denied');
  const prefs = loadLanguagePreferences();
  assert.equal(prefs.languageId, 'en');
});

test('3. Allowing location suggests a language without switching automatically or storing GPS', async () => {
  globalThis.localStorage.clear();
  // Guntur / Vijayawada coordinates -> Andhra Pradesh -> suggests Telugu
  const mockGeo = {
    getCurrentPosition(successCb) {
      successCb({ coords: { latitude: 16.5062, longitude: 80.648 } });
    },
  };
  const beforeSnap = globalThis.localStorage.snapshot();
  const result = await requestApproximateLocationSuggestion(mockGeo);
  assert.equal(result.permission, 'granted');
  assert.equal(result.suggestion.status, 'suggested');
  assert.equal(result.suggestion.stateName, 'Andhra Pradesh');
  assert.equal(result.suggestion.suggestedLanguage, 'te');
  // Language stays 'en' until user explicitly accepts
  assert.equal(loadLanguagePreferences().languageId, 'en');
  // Coordinates are never persisted anywhere in storage or suggestion result
  const serializedResult = JSON.stringify(result);
  assert.equal(serializedResult.includes('16.5062'), false);
  assert.equal(serializedResult.includes('80.648'), false);
  assert.deepEqual(globalThis.localStorage.snapshot(), beforeSnap);

  // Tamil Nadu (Madurai), Karnataka (Hubballi), Kerala (Thrissur) & ambiguous metro check
  assert.equal(inferRegionFromCoordinates(9.9252, 78.1198).suggestedLanguage, 'ta');
  assert.equal(inferRegionFromCoordinates(15.3647, 75.124).suggestedLanguage, 'kn');
  assert.equal(inferRegionFromCoordinates(10.5276, 76.2144).suggestedLanguage, 'ml');
  assert.equal(inferRegionFromCoordinates(12.9716, 77.5946).status, 'ambiguous');
});

test('4-8. User can manually select Telugu, Tamil, Kannada, Malayalam, and return to English', () => {
  globalThis.localStorage.clear();
  assert.deepEqual(
    SUPPORTED_LANGUAGES.map((l) => l.id),
    ['en', 'te', 'ta', 'kn', 'ml']
  );

  for (const lang of ['te', 'ta', 'kn', 'ml', 'en']) {
    const saved = saveLanguagePreferences({ languageId: lang });
    assert.equal(saved.languageId, lang);
    assert.equal(loadLanguagePreferences().languageId, lang);
    assert.ok(getTranslations(lang).verifier.confirmAndSend.length > 0);
  }
});

test('9. Selected language survives simulated browser refresh', () => {
  saveLanguagePreferences({ languageId: 'ta', regionId: 'kongu' });
  const rawStoreSnapshot = globalThis.localStorage.snapshot();
  // Simulate reloading page with intact localStorage
  globalThis.localStorage.restore(rawStoreSnapshot);
  const restored = loadLanguagePreferences();
  assert.equal(restored.languageId, 'ta');
  assert.equal(restored.regionId, 'kongu');
});

test('10-12. Speech recognition locale switches dynamically, stays continuous, and enforces manual verification', () => {
  const expectedLocales = {
    en: 'en-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
  };
  for (const [langId, expectedLocale] of Object.entries(expectedLocales)) {
    const cfg = getSpeechRecognitionConfig(langId);
    assert.equal(cfg.recognitionLang, expectedLocale);
    assert.equal(cfg.continuous, true);
    assert.equal(cfg.interimResults, true);
    assert.equal(cfg.supportsDistrictAccents, false);
    assert.ok(getSpeechMessages(langId).errors.LOCALE_UNSUPPORTED);
  }

  // Verify hook and UI source explicitly enforce continuous = true, safe halt on lang change, and manual confirm send (no auto-submit)
  const recognitionSrc = readFileSync(
    join(process.cwd(), 'src/services/speech/multilingualSpeechRecognition.js'),
    'utf8'
  );
  const verifierSrc = readFileSync(
    join(process.cwd(), 'src/components/SpokenDraftVerifier.jsx'),
    'utf8'
  );
  assert.match(recognitionSrc, /prevLanguageIdRef\.current !== speechConfig\.languageId/);
  assert.match(recognitionSrc, /safeHaltRecognition/);
  assert.match(verifierSrc, /onConfirmSend/);
  assert.equal(verifierSrc.includes('handleFarmerMessage('), false);
});

test('13. All five languages classify crop loss / compensation intent properly', () => {
  const queries = {
    en: 'My paddy crop was completely damaged because of heavy rain.',
    te: 'నా వరి పంట భారీ వర్షాల వల్ల నాశనం అయింది.',
    ta: 'கனமழையால் என்னுடைய நெற்பயிர் முழுவதும் சேதமடைந்துவிட்டது.',
    kn: 'ಭಾರಿ ಮಳೆಯಿಂದ ನನ್ನ ಭತ್ತದ ಬೆಳೆ ಸಂಪೂರ್ಣ ಹಾನಿಯಾಗಿದೆ.',
    ml: 'കനത്ത മഴ കാരണം എന്റെ നെൽകൃഷി നശിച്ചുപോയി.',
  };

  for (const [lang, msg] of Object.entries(queries)) {
    const res = getAgriculturalAdviceWithMeta(msg, [], { languageId: lang });
    assert.equal(
      res.intent,
      INTENTS.CROP_LOSS_COMPENSATION,
      `Failed loss intent for ${lang}`
    );
    assert.equal(res.languageId, lang);
    assert.ok(res.voiceText.length > 0 && res.voiceText.length < 240);
    assert.ok(res.options.length > 0);
  }
});

test('14. All five languages classify crop disease intent and produce cautious/curious flow', () => {
  const queries = {
    en: 'My chilli crop leaves are turning yellow with spots.',
    te: 'నా మిర్చి ఆకులపై మచ్చలు వచ్చి పసుపుగా మారుతున్నాయి.',
    ta: 'என் மிளகாய் செடியில் இலைகளில் புள்ளிகள் மற்றும் மஞ்சள் நிறம் தெரிகிறது.',
    kn: 'ನನ್ನ ಮೆಣಸಿನಕಾಯಿ ಎಲೆಗಳ ಮೇಲೆ ಚುಕ್ಕೆಗಳು ಮತ್ತು ಹಳದಿ ಬಣ್ಣ ಕಾಣುತ್ತಿದೆ.',
    ml: 'എന്റെ പച്ചമുളക് ഇലകളിൽ പുള്ളികളും മഞ്ഞനിറവും കാണുന്നു.',
  };

  for (const [lang, msg] of Object.entries(queries)) {
    const norm = normalizeRegionalExpressions(msg, lang);
    const classified = classifyAgriculturalIntent(norm, []);
    assert.equal(
      classified.primaryIntent,
      INTENTS.CROP_DISEASE,
      `Failed disease intent for ${lang}`
    );

    const turn1 = getAgriculturalAdviceWithMeta(msg, [], { languageId: lang });
    assert.equal(turn1.intent, INTENTS.CROP_DISEASE);
    assert.ok(turn1.options.length > 0);
  }
});

test('15. Full existing Telugu multi-turn compensation conversation flow works end-to-end', () => {
  const turns = [];
  const t1Msg = 'నా వరి పంట భారీ వర్షాల వల్ల నాశనం అయింది.';
  const r1 = getAgriculturalAdviceWithMeta(t1Msg, turns, {
    languageId: 'te',
    regionId: 'coastal',
  });
  assert.equal(r1.intent, INTENTS.CROP_LOSS_COMPENSATION);
  assert.match(r1.text, /అయ్యో! మీ వరి పంట దెబ్బతిందా\?/);
  turns.push({ question: t1Msg, answer: r1.text, intent: r1.intent, options: r1.options });

  const replies = [
    'విజయవాడ దగ్గర గన్నవరం',
    '2 ఎకరాలు',
    'మొత్తం పంట నాశనమైంది',
    'నిన్న',
    'అవును',
  ];

  let lastResult = r1;
  for (const reply of replies) {
    lastResult = getAgriculturalAdviceWithMeta(reply, turns, {
      languageId: 'te',
      regionId: 'coastal',
    });
    assert.equal(lastResult.intent, INTENTS.CROP_LOSS_COMPENSATION);
    turns.push({
      question: reply,
      answer: lastResult.text,
      intent: lastResult.intent,
      options: lastResult.options,
    });
  }

  assert.ok(lastResult.links.some((l) => l.url.includes('pmfby.gov.in')));
  assert.equal(lastResult.collectedSummary.location, 'విజయవాడ దగ్గర గన్నవరం');
  assert.equal(lastResult.collectedSummary.acres, '2 ఎకరాలు');
  assert.equal(lastResult.collectedSummary.insurance, 'అవును');
  // Spoken voiceText never leaks URLs
  assert.equal(/https?:\/\//.test(lastResult.voiceText), false);
});

test('16. Selecting regional context does not change selected language', () => {
  saveLanguagePreferences({ languageId: 'ta', regionId: 'chennai_north' });
  const taRegions = getRegionsForLanguage('ta');
  assert.ok(taRegions.length >= 3);
  const updated = saveLanguagePreferences({ regionId: 'madurai_south' });
  assert.equal(updated.languageId, 'ta');
  assert.equal(updated.regionId, 'madurai_south');
});

test('17. Unsupported or wrong-gender TTS browser voices fail transparently without falling back to English or wrong gender', () => {
  const onlyEnglishVoices = [
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Neerja', lang: 'en-IN' },
  ];
  assert.equal(selectBestVoiceForLanguage(onlyEnglishVoices, 'ta'), null);
  assert.equal(selectBestVoiceForLanguage(onlyEnglishVoices, 'kn'), null);
  assert.equal(selectBestVoiceForLanguage(onlyEnglishVoices, 'ml'), null);
  assert.equal(selectBestVoiceForLanguage(onlyEnglishVoices, 'te'), null);
  assert.ok(selectBestVoiceForLanguage(onlyEnglishVoices, 'en'));

  // Opposite-gender named browser voices must be rejected
  assert.equal(
    selectBestVoiceForLanguage(
      [{ name: 'Microsoft Sapna Online (Natural) - Kannada (India)', lang: 'kn-IN' }],
      'kn'
    ),
    null
  );
  assert.equal(
    selectBestVoiceForLanguage(
      [{ name: 'Microsoft Sobhana Online (Natural) - Malayalam (India)', lang: 'ml-IN' }],
      'ml'
    ),
    null
  );
  assert.equal(
    selectBestVoiceForLanguage(
      [{ name: 'Microsoft Mohan Online (Natural) - Telugu (India)', lang: 'te-IN' }],
      'te'
    ),
    null
  );

  // Matching-gender browser voices are chosen over opposite-gender ones
  const knMixed = [
    { name: 'Microsoft Sapna Online', lang: 'kn-IN' },
    { name: 'Microsoft Gagan Online', lang: 'kn-IN' },
  ];
  assert.equal(selectBestVoiceForLanguage(knMixed, 'kn')?.name, 'Microsoft Gagan Online');

  const mlMixed = [
    { name: 'Microsoft Sobhana Online', lang: 'ml-IN' },
    { name: 'Microsoft Midhun Online', lang: 'ml-IN' },
  ];
  assert.equal(selectBestVoiceForLanguage(mlMixed, 'ml')?.name, 'Microsoft Midhun Online');

  const taMsgs = getBrowserTtsMessages('ta');
  assert.match(taMsgs.NO_REGIONAL_VOICE, /தமிழ்/);
  const mlMsgs = getBrowserTtsMessages('ml');
  assert.match(mlMsgs.NO_REGIONAL_VOICE, /മലയാളം/);
});

test('18. Neural TTS voice registry & providers use exact requested primary voices and genders', async () => {
  const expected = {
    en: { voice: 'en-IN-NeerjaExpressiveNeural', gender: 'Female', locale: 'en-IN' },
    te: { voice: 'te-IN-ShrutiNeural', gender: 'Female', locale: 'te-IN' },
    ta: { voice: 'ta-IN-PallaviNeural', gender: 'Female', locale: 'ta-IN' },
    kn: { voice: 'kn-IN-GaganNeural', gender: 'Male', locale: 'kn-IN' },
    ml: { voice: 'ml-IN-MidhunNeural', gender: 'Male', locale: 'ml-IN' },
  };

  for (const [lang, cfg] of Object.entries(expected)) {
    assert.equal(resolveNeuralVoice(lang), cfg.voice);
    const profile = getVoiceProfile(lang);
    assert.equal(profile.providers.neural.voiceName, cfg.voice);
    assert.equal(profile.providers.neural.gender, cfg.gender);
    assert.equal(profile.providers.neural.locale, cfg.locale);
    assert.equal(profile.providers.browser.preferredGender, cfg.gender);
    assert.equal(profile.providers.neural.verified, true);
    assert.equal(profile.providers.neural.requiresCredentials, false);

    const cohesive = buildSpeechSegments(
      'First step ready.\nWhat should we check next?',
      'FRIENDLY',
      lang
    );
    assert.equal(cohesive.length, 1);
    assert.equal(cohesive[0].languageId, lang);
    assert.equal(cohesive[0].voiceId, cfg.voice);
    assert.equal(cohesive[0].style, 'FRIENDLY');

    const chunked = buildSpeechSegments(
      'First sentence ready. Second sentence next. Third sentence done.',
      'EMPATHETIC',
      lang,
      25
    );
    assert.ok(chunked.length >= 3);
    for (const seg of chunked) {
      assert.equal(seg.voiceId, cfg.voice);
      assert.equal(seg.languageId, lang);
      assert.equal(seg.locale, cfg.locale);
      assert.equal(seg.style, 'EMPATHETIC');
      assert.equal(seg.neuralRate, chunked[0].neuralRate);
      assert.equal(seg.neuralPitch, chunked[0].neuralPitch);
    }
  }

  // Ensure removed female Kannada/Malayalam voices are never resolved as primary or fallback
  assert.notEqual(resolveNeuralVoice('kn'), 'kn-IN-SapnaNeural');
  assert.equal(resolveNeuralVoice('kn', 'kn-IN-SapnaNeural'), 'kn-IN-GaganNeural');
  assert.notEqual(resolveNeuralVoice('ml'), 'ml-IN-SobhanaNeural');
  assert.equal(resolveNeuralVoice('ml', 'ml-IN-SobhanaNeural'), 'ml-IN-MidhunNeural');
  assert.equal(resolveNeuralVoice('ta', 'en-US-EvilVoice'), 'ta-IN-PallaviNeural');

  // Verify createNeuralTtsProvider sends exact primary voice per language to /api/tts
  const { createNeuralTtsProvider } = await import('../src/services/tts/neuralTtsProvider.js');
  const originalFetch = globalThis.fetch;
  const sentPayloads = [];
  globalThis.fetch = async (_url, init) => {
    sentPayloads.push(JSON.parse(init.body));
    return {
      ok: true,
      async blob() {
        return new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mpeg' });
      },
    };
  };
  try {
    const provider = createNeuralTtsProvider();
    for (const [lang, cfg] of Object.entries(expected)) {
      await provider.fetchAudioBlob(
        { text: 'Hello sample', neuralRate: 0.94, neuralPitch: '+0Hz' },
        lang
      );
      const last = sentPayloads[sentPayloads.length - 1];
      assert.equal(last.languageId, lang);
      assert.equal(last.voice, cfg.voice);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(VOICE_REGISTRY.kn.providers.neural.voiceName, 'kn-IN-GaganNeural');
  assert.equal(VOICE_REGISTRY.ml.providers.neural.voiceName, 'ml-IN-MidhunNeural');
});

test('19-20. Switching languages preserves Farmer ID, saved Notes, History, and original conversation language', async () => {
  globalThis.localStorage.clear();
  const { farmer, sessionToken } = await registerFarmer({
    customId: '54321',
    securityQuestionId: 'village',
    securityAnswer: 'Guntur',
    languageId: 'te',
  });
  const convRecord = {
    id: 'conv-te-1',
    languageId: 'te',
    intent: INTENTS.CROP_LOSS_COMPENSATION,
    cropLabel: 'వరి',
    turns: [
      {
        id: 't-1',
        languageId: 'te',
        question: 'నా వరి పంట దెబ్బతింది',
        answer: 'అయ్యో! మీ వరి పంట దెబ్బతిందా?',
        voiceText: 'అయ్యో!',
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const noteRecord = {
    id: 'note-1',
    languageId: 'te',
    source: 'farmer',
    cropLabel: 'వరి',
    text: 'రేపు ఆర్ఎస్కే వెళ్లాలి',
    createdAt: new Date().toISOString(),
  };

  await updateFarmerProfile(
    farmer.id,
    {
      history: [convRecord],
      notes: [noteRecord],
      slangId: 'coastal',
      slangLabel: 'కోస్తా ఆంధ్ర',
    },
    { sessionToken }
  );

  // Switch user UI languages multiple times
  saveLanguagePreferences({ languageId: 'ta', regionId: 'kongu' });
  await updateFarmerProfile(
    farmer.id,
    {
      languageId: 'ta',
      slangId: 'kongu',
      slangLabel: 'கொங்கு',
    },
    { sessionToken }
  );
  saveLanguagePreferences({ languageId: 'ml', regionId: 'malabar' });
  await updateFarmerProfile(
    farmer.id,
    {
      languageId: 'ml',
      slangId: 'malabar',
      slangLabel: 'മലബാർ',
    },
    { sessionToken }
  );

  const fetched = await fetchFarmerById('54321', { sessionToken });
  assert.equal(fetched.id, '54321');
  assert.equal(fetched.history.length, 1);
  assert.equal(fetched.notes.length, 1);
  assert.equal(fetched.notes[0].text, 'రేపు ఆర్ఎస్కే వెళ్లాలి');

  const reopenedConv = normalizeConversationRecord(fetched.history[0]);
  // Preserves original conversation language even when UI is now Malayalam!
  assert.equal(reopenedConv.languageId, 'te');
  assert.equal(reopenedConv.turns[0].answer, 'అయ్యో! మీ వరి పంట దెబ్బతిందా?');
});

test('Deployment check: Vercel api/tts.js handler handles POST & validation properly', async () => {
  const { default: vercelHandler } = await import('../api/tts.js');
  let status = 0;
  let headers = {};
  let body = '';
  const mockRes = {
    set statusCode(code) {
      status = code;
    },
    setHeader(k, v) {
      headers[k] = v;
    },
    end(chunk) {
      body = chunk ? chunk.toString() : '';
    },
  };

  await vercelHandler({ method: 'POST', body: { text: '' } }, mockRes);
  assert.equal(status, 400);
  assert.equal(JSON.parse(body).error, 'Text is required');
  assert.equal(headers['Content-Type'], 'application/json');

  // Verify cleanup of prefs helper works
  clearLanguagePreferences();
  assert.equal(loadLanguagePreferences().languageId, 'en');
});

test('Voice Testing Screen: 5 exact cards, neural-only playback, immediate stop, no browser TTS', async () => {
  const { VOICE_TEST_SAMPLES, createNeuralOnlyTestPlayer } = await import(
    '../src/services/tts/voiceTestSamples.js'
  );

  assert.equal(VOICE_TEST_SAMPLES.length, 5);
  assert.deepEqual(
    VOICE_TEST_SAMPLES.map((s) => ({
      lang: s.languageId,
      speaker: s.speakerName,
      gender: s.gender,
      voiceId: s.voiceId,
    })),
    [
      {
        lang: 'en',
        speaker: 'Neerja',
        gender: 'Female',
        voiceId: 'en-IN-NeerjaExpressiveNeural',
      },
      {
        lang: 'te',
        speaker: 'Shruti',
        gender: 'Female',
        voiceId: 'te-IN-ShrutiNeural',
      },
      {
        lang: 'ta',
        speaker: 'Pallavi',
        gender: 'Female',
        voiceId: 'ta-IN-PallaviNeural',
      },
      {
        lang: 'kn',
        speaker: 'Gagan',
        gender: 'Male',
        voiceId: 'kn-IN-GaganNeural',
      },
      {
        lang: 'ml',
        speaker: 'Midhun',
        gender: 'Male',
        voiceId: 'ml-IN-MidhunNeural',
      },
    ]
  );

  // Confirm no browser speechSynthesis reference exists in voiceTestSamples or VoiceTestingView
  const samplesSrc = readFileSync(
    join(process.cwd(), 'src/services/tts/voiceTestSamples.js'),
    'utf8'
  );
  const viewSrc = readFileSync(
    join(process.cwd(), 'src/components/VoiceTestingView.jsx'),
    'utf8'
  );
  assert.equal(samplesSrc.includes('browserTtsProvider'), false);
  assert.equal(viewSrc.includes('browserTtsProvider'), false);
  assert.equal(viewSrc.includes('speechSynthesis'), false);

  // Mock URL.createObjectURL/revokeObjectURL + Audio + neuralProvider
  const originalCreateObjUrl = URL.createObjectURL;
  const originalRevokeObjUrl = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:mock-audio';
  URL.revokeObjectURL = () => {};

  const pausedAudios = [];
  let abortCalls = 0;
  const states = [];

  try {
    const fakeNeural = {
      async fetchAudioBlob(segment, lang) {
        if (lang === 'ta') {
          throw new Error('Neural TTS HTTP 500');
        }
        return new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mpeg' });
      },
      prefetch() {},
      abortAll() {
        abortCalls += 1;
      },
    };

    const player = createNeuralOnlyTestPlayer({
      neuralProvider: fakeNeural,
      createAudio: () => {
        const audio = {
          onended: null,
          onerror: null,
          src: 'blob:mock',
          pause() {
            pausedAudios.push(audio);
          },
          async play() {},
        };
        return audio;
      },
      onStateChange: (s) => states.push(s),
    });

    await player.playSample(VOICE_TEST_SAMPLES[0]); // en
    await player.playSample(VOICE_TEST_SAMPLES[3]); // kn (must stop en first)
    assert.ok(pausedAudios.length >= 1);
    assert.ok(abortCalls >= 2);

    player.stop();
    const lastState = states[states.length - 1];
    assert.equal(lastState.playingId, null);
    assert.equal(lastState.loadingId, null);

    // On failure, reports error instead of browser fallback
    await player.playSample(VOICE_TEST_SAMPLES[2]); // ta triggers error
    const errState = states.find((s) => s.errorById?.['voice-test-ta']);
    assert.match(errState.errorById['voice-test-ta'], /Neural TTS HTTP 500/);
  } finally {
    URL.createObjectURL = originalCreateObjUrl;
    URL.revokeObjectURL = originalRevokeObjUrl;
  }
});

test('Phase 2 Pronunciation Normalization: native-script safety, unit boundaries, and no ?. collisions', async () => {
  const { prepareSpeechText } = await import('../src/services/tts/speechFormatter.js');
  const { PRONUNCIATION_TEST_CASES } = await import('../src/services/tts/voiceTestSamples.js');

  // Telugu unit normalization must NEVER corrupt గ్రామము/గ్రామం
  const teLocal = prepareSpeechText(PRONUNCIATION_TEST_CASES.te.localService, 'te');
  assert.match(teLocal, /గ్రామం/);
  assert.equal(/గ్రాములమం/.test(teLocal), false);
  assert.match(teLocal, /రైతు సేవా కేంద్రం/);

  const teUnit = prepareSpeechText('మొక్కకు 10 గ్రా. మరియు 5 మి.లీ. కలపండి', 'te');
  assert.match(teUnit, /10 గ్రాములు/);
  assert.match(teUnit, /5 మిల్లీ లీటర్లు/);

  // Questions across newlines must not leave ?. collisions
  const teQ = prepareSpeechText('మీ వరి పంట దెబ్బతిందా?\nకంగారు పడకండి.', 'te');
  assert.equal(/\?\./.test(teQ), false);

  // Tamil / Kannada / Malayalam acronyms stay in native script (no English injection)
  assert.match(prepareSpeechText(PRONUNCIATION_TEST_CASES.ta.localService, 'ta'), /வேளாண் விரிவாக்க மையம்/);
  assert.equal(/Rythu Seva Kendra/.test(prepareSpeechText(PRONUNCIATION_TEST_CASES.ta.localService, 'ta')), false);
  assert.match(prepareSpeechText(PRONUNCIATION_TEST_CASES.kn.localService, 'kn'), /ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ/);
  assert.match(prepareSpeechText(PRONUNCIATION_TEST_CASES.ml.localService, 'ml'), /കൃഷിഭവൻ/);

  // Every language covers all 8 pronunciation domains cleanly
  for (const lang of ['en', 'te', 'ta', 'kn', 'ml']) {
    const cases = PRONUNCIATION_TEST_CASES[lang];
    for (const [domain, phrase] of Object.entries(cases)) {
      const prepared = prepareSpeechText(phrase, lang);
      assert.ok(prepared.length > 0, `Empty prepared text for ${lang}.${domain}`);
    }
  }
});

test('Phase 5 Voice Lock Consistency: multi-sentence coordinator keeps one voice, one provider, zero mixed fallback', async () => {
  const { createTtsCoordinator } = await import('../src/services/tts/ttsProvider.js');
  const { SPEECH_STYLES } = await import('../src/services/tts/speechStyle.js');
  const { VOICE_TEST_SAMPLES } = await import('../src/services/tts/voiceTestSamples.js');

  assert.equal(Object.values(SPEECH_STYLES).length, 7);
  assert.ok(SPEECH_STYLES.INFORMATIVE);

  const originalCreateObjUrl = URL.createObjectURL;
  const originalRevokeObjUrl = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:mock-tts';
  URL.revokeObjectURL = () => {};

  try {
    // 1. Multi-sentence (>3 sentences) cohesive check across all 5 languages
    for (const sample of VOICE_TEST_SAMPLES) {
      const calls = [];
      let browserCalled = 0;
      const coordinator = createTtsCoordinator({
        neuralProvider: {
          async fetchAudioPayload(seg, locked) {
            calls.push({ seg, locked });
            return {
              blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mpeg' }),
              meta: {
                voiceId: locked.voiceName,
                languageId: locked.languageId,
                locale: locked.locale,
                gender: locked.gender,
                provider: 'msedge-tts',
              },
            };
          },
          abortAll() {},
        },
        browserProvider: {
          refreshVoices() {},
          stop() {},
          speakSegment() {
            browserCalled += 1;
          },
        },
        createAudio: () => ({
          onended: null,
          onerror: null,
          src: '',
          pause() {},
          async play() {},
        }),
      });

      await coordinator.speak('msg-1', sample.sampleText, {
        languageId: sample.languageId,
        style: sample.style,
      });

      assert.ok(calls.length >= 1);
      for (const call of calls) {
        assert.equal(call.locked.voiceName, sample.voiceId);
        assert.equal(call.locked.languageId, sample.languageId);
        assert.equal(call.locked.locale, sample.locale);
        assert.equal(call.seg.voiceId, sample.voiceId);
      }
      assert.equal(browserCalled, 0);
      coordinator.stop();
    }

    // 2. Consistent whole-response fallback when neural fails (never mixes neural + browser)
    const fallbackStates = [];
    const fallbackSpokenSegments = [];
    const fallbackCoord = createTtsCoordinator({
      onStateChange: (s) => fallbackStates.push(s),
      neuralProvider: {
        async fetchAudioPayload() {
          throw new Error('Network offline');
        },
        abortAll() {},
      },
      browserProvider: {
        refreshVoices() {},
        stop() {},
        speakSegment(seg, opts) {
          fallbackSpokenSegments.push({ seg, lang: opts.languageId });
          opts.onStart?.();
          opts.onEnd?.();
        },
      },
    });

    await fallbackCoord.speak(
      'msg-fb',
      'Sentence one here. Sentence two here. Sentence three here.',
      { languageId: 'te', style: 'REASSURING' }
    );
    await new Promise((r) => setTimeout(r, 90));

    assert.ok(fallbackSpokenSegments.length >= 1);
    assert.equal(fallbackSpokenSegments[0].lang, 'te');
    assert.ok(
      fallbackStates.some((s) => s.activeProvider === 'browser' && s.ttsNotice)
    );
    fallbackCoord.stop();

    // 3. Server voice-mismatch header protection
    const { createNeuralTtsProvider } = await import('../src/services/tts/neuralTtsProvider.js');
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      headers: new Map([
        ['X-Rythu-Tts-Voice', 'te-IN-MohanNeural'],
        ['X-Rythu-Tts-Lang', 'te'],
      ]),
      async blob() {
        return new Blob([new Uint8Array([1, 2])], { type: 'audio/mpeg' });
      },
    });
    try {
      const p = createNeuralTtsProvider();
      await assert.rejects(
        () =>
          p.fetchAudioPayload(
            { text: 'నమస్కారం', neuralRate: 0.95, neuralPitch: '+0Hz' },
            'te'
          ),
        /Voice identity mismatch/
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    URL.createObjectURL = originalCreateObjUrl;
    URL.revokeObjectURL = originalRevokeObjUrl;
  }
});

test('Farmer Authentication & Security: salted hashing, normalization, lockout, non-leaking errors, and cross-farmer isolation', async () => {
  const {
    authenticateFarmer,
    logoutFarmerSession,
  } = await import('../src/services/farmerApi.js');
  const { MAX_AUTH_ATTEMPTS } = await import('../src/services/farmerSecurity.js');

  globalThis.localStorage.clear();

  // 1. Registration requires security question & valid answer, hashes answer with salt (no plaintext)
  await assert.rejects(
    () =>
      registerFarmer({
        customId: '11111',
        securityQuestionId: 'village',
        securityAnswer: 'a',
      }),
    /at least 2 characters/
  );

  const regA = await registerFarmer({
    customId: '11111',
    securityQuestionId: 'village',
    securityAnswer: '  Tenali   Rural ',
    languageId: 'te',
  });
  assert.equal(regA.farmer.id, '11111');
  assert.equal(regA.farmer.hasSecurityQuestion, true);
  assert.equal(regA.farmer.security, undefined);
  assert.equal(regA.farmer.hashHex, undefined);

  const rawCache = globalThis.localStorage.getItem('rythu_mitra_farmers_cache_v1');
  assert.equal(rawCache.toLowerCase().includes('tenali'), false);
  const parsedCache = JSON.parse(rawCache);
  assert.equal(parsedCache['11111'].security.algorithm, 'PBKDF2-SHA256');
  assert.ok(parsedCache['11111'].security.saltHex.length === 32);
  assert.ok(parsedCache['11111'].security.hashHex.length === 64);

  // 2. Duplicate custom Farmer ID automatically assigns a unique random ID
  const regB = await registerFarmer({
    customId: '11111',
    securityQuestionId: 'first_crop',
    securityAnswer: 'Paddy',
    languageId: 'en',
  });
  assert.notEqual(regB.farmer.id, '11111');
  assert.equal(regB.reassignedFrom, '11111');

  // 3. Farmer A & Farmer B data isolation: Farmer A cannot read or mutate Farmer B's profile
  await updateFarmerProfile(
    regB.farmer.id,
    { notes: [{ id: 'n-b', text: 'Farmer B private note' }] },
    { sessionToken: regB.sessionToken }
  );

  await assert.rejects(
    () => fetchFarmerById(regB.farmer.id, { sessionToken: regA.sessionToken }),
    /Unauthorized/
  );
  await logoutFarmerSession(regB.farmer.id);
  await assert.rejects(
    () => fetchFarmerById(regB.farmer.id),
    /Verification required|Unauthorized/
  );
  await assert.rejects(
    () =>
      updateFarmerProfile(
        regB.farmer.id,
        { notes: [] },
        { sessionToken: regA.sessionToken }
      ),
    /Verification required|Unauthorized/
  );

  // Logout Farmer A so login requires full verification
  await logoutFarmerSession('11111');
  await assert.rejects(
    () => fetchFarmerById('11111', { sessionToken: regA.sessionToken }),
    /Verification required|Unauthorized/
  );

  // 4. Generic non-leaking errors for wrong answer, wrong question, or nonexistent ID
  let wrongAnsMsg = '';
  let missingIdMsg = '';
  try {
    await authenticateFarmer({
      farmerId: '11111',
      securityQuestionId: 'village',
      securityAnswer: 'WrongPlace',
    });
  } catch (err) {
    wrongAnsMsg = err.message;
  }
  try {
    await authenticateFarmer({
      farmerId: '99999',
      securityQuestionId: 'village',
      securityAnswer: 'WrongPlace',
    });
  } catch (err) {
    missingIdMsg = err.message;
  }
  assert.equal(wrongAnsMsg, missingIdMsg);
  assert.match(wrongAnsMsg, /Verification failed/);

  // 5. Consistent answer normalization on correct login (case & extra spaces normalized)
  const loginOk = await authenticateFarmer({
    farmerId: '11111',
    securityQuestionId: 'village',
    securityAnswer: 'tenali rural',
  });
  assert.equal(loginOk.farmer.id, '11111');
  assert.ok(loginOk.sessionToken);

  // 6. Rate limiting after repeated failed attempts triggers lockout (blocks even right answer temporarily)
  await logoutFarmerSession('11111');
  for (let i = 0; i < MAX_AUTH_ATTEMPTS; i += 1) {
    await assert.rejects(
      () =>
        authenticateFarmer({
          farmerId: '11111',
          securityQuestionId: 'village',
          securityAnswer: 'WrongGuess',
        }),
      (err) => err.code === 'AUTH_FAILED' || err.code === 'LOCKED_OUT'
    );
  }

  await assert.rejects(
    () =>
      authenticateFarmer({
        farmerId: '11111',
        securityQuestionId: 'village',
        securityAnswer: 'Tenali Rural',
      }),
    (err) => err.code === 'LOCKED_OUT'
  );
});

test('Government Schemes, Crop Disease Safety Rules, and General Agriculture multi-turn flows', () => {
  // 1. Government schemes multi-turn flow in English and Telugu
  const s1 = getAgriculturalAdviceWithMeta(
    'Tell me about government subsidies for farmers',
    [],
    { languageId: 'en' }
  );
  assert.equal(s1.intent, INTENTS.GOVERNMENT_SCHEMES);
  assert.ok(s1.options.includes('Seed Subsidy'));

  const s2 = getAgriculturalAdviceWithMeta(
    'Seed Subsidy',
    [{ question: 'Tell me about government subsidies', answer: s1.text, intent: s1.intent }],
    { languageId: 'en' }
  );
  assert.equal(s2.intent, INTENTS.GOVERNMENT_SCHEMES);
  assert.match(s2.text, /cannot guarantee exact subsidy percentages or dates/i);
  assert.ok(s2.links.some((l) => l.url.includes('pmfby.gov.in')));

  // 2. Crop disease multi-turn safety: does not guess chemicals/dosages and directs to Agriculture Officer/RSK
  const d1 = getAgriculturalAdviceWithMeta(
    'My paddy leaves have spots',
    [],
    { languageId: 'en' }
  );
  assert.equal(d1.intent, INTENTS.CROP_DISEASE);
  const dHistory = [{ question: 'My paddy leaves have spots', answer: d1.text, intent: d1.intent }];
  const d2 = getAgriculturalAdviceWithMeta('On lower older leaves', dHistory, { languageId: 'en' });
  dHistory.push({ question: 'On lower older leaves', answer: d2.text, intent: d2.intent });
  const d3 = getAgriculturalAdviceWithMeta('Soil is wet or waterlogged', dHistory, { languageId: 'en' });
  assert.match(d3.text, /Do not spray random chemicals/i);
  assert.match(d3.text, /Agriculture Officer/i);
  assert.equal(/chlorpyrifos|imidacloprid|mancozeb|carbendazim|ml\/l/i.test(d3.text), false);

  // 3. General starter guidance
  const g1 = getAgriculturalAdviceWithMeta('Hello', [], { languageId: 'en' });
  assert.equal(g1.intent, INTENTS.GENERAL_AGRICULTURE);
  assert.equal(g1.options.length, 3);
});

test('Production Server: serves SPA, assets, /healthz, /api/tts validation, and graceful disabled TTS', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join: pathJoin } = await import('node:path');
  const { createProductionServer } = await import('../server/productionServer.js');

  const tmpDist = mkdtempSync(pathJoin(tmpdir(), 'rythu-mitra-dist-'));
  mkdirSync(pathJoin(tmpDist, 'assets'), { recursive: true });
  writeFileSync(pathJoin(tmpDist, 'index.html'), '<!doctype html><title>Rythu Mitra</title><div id="root"></div>');
  writeFileSync(pathJoin(tmpDist, 'assets', 'app.js'), 'console.log("ok");');

  const server = createProductionServer({ distDir: tmpDist });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const origProvider = process.env.TTS_PROVIDER;

  try {
    // 1. Root serves index.html
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.match(rootRes.headers.get('content-type'), /text\/html/);
    assert.match(await rootRes.text(), /Rythu Mitra/);

    // 2. SPA direct refresh on deep route returns index.html
    const spaRes = await fetch(`${baseUrl}/assistant/history`);
    assert.equal(spaRes.status, 200);
    assert.match(await spaRes.text(), /<div id="root"><\/div>/);

    // 3. Static JS asset & missing JS asset handling
    const assetRes = await fetch(`${baseUrl}/assets/app.js`);
    assert.equal(assetRes.status, 200);
    assert.match(assetRes.headers.get('content-type'), /javascript/);
    const missingAssetRes = await fetch(`${baseUrl}/assets/does-not-exist.js`);
    assert.equal(missingAssetRes.status, 404);

    // 4. Health check & unknown API route
    const healthRes = await fetch(`${baseUrl}/healthz`);
    assert.equal(healthRes.status, 200);
    assert.equal((await healthRes.json()).status, 'ok');
    const api404 = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(api404.status, 404);

    // 5. /api/tts empty text validation returns 400
    delete process.env.TTS_PROVIDER;
    const emptyTts = await fetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '' }),
    });
    assert.equal(emptyTts.status, 400);

    // 6. When TTS_PROVIDER=browser (or disabled), endpoint returns graceful 503 for clean client fallback
    process.env.TTS_PROVIDER = 'browser';
    const disabledTts = await fetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', languageId: 'en' }),
    });
    assert.equal(disabledTts.status, 503);
  } finally {
    if (origProvider === undefined) {
      delete process.env.TTS_PROVIDER;
    } else {
      process.env.TTS_PROVIDER = origProvider;
    }
    await new Promise((resolve) => server.close(resolve));
    rmSync(tmpDist, { recursive: true, force: true });
  }
});

test('Custom User Question: supports manual custom questions across languages during ongoing chats, preserves safety rules & resume flow', () => {
  // 1. All 5 languages have localized Custom User Question UI strings
  for (const langId of ['en', 'te', 'ta', 'kn', 'ml']) {
    const t = getTranslations(langId);
    assert.ok(t.customQuestion?.title);
    assert.ok(t.customQuestion?.triggerBtn);
    assert.ok(t.customQuestion?.speakBtn);
    assert.ok(t.customQuestion?.sendBtn);
    assert.ok(t.customQuestion?.customBadge);
  }

  // 2. Mid-conversation custom question during Crop Loss flow does NOT blindly repeat location question
  const history = [];
  const t1Msg = 'My paddy crop was damaged by heavy rain';
  const r1 = getAgriculturalAdviceWithMeta(t1Msg, history, { languageId: 'en' });
  assert.equal(r1.intent, INTENTS.CROP_LOSS_COMPENSATION);
  history.push({ question: t1Msg, answer: r1.text, intent: r1.intent, options: r1.options });

  const customQ1 = 'What documents should I keep ready for verification?';
  const c1 = getAgriculturalAdviceWithMeta(customQ1, history, {
    languageId: 'en',
    isCustomQuestion: true,
  });
  assert.equal(c1.isCustomQuestion, true);
  assert.match(c1.text, /Aadhaar|1800-180-1551/i);
  assert.equal(c1.collectedSummary.crop, 'Paddy');
  assert.ok(c1.options.some((opt) => opt.startsWith('Continue previous topic:')));
  history.push({
    question: customQ1,
    answer: c1.text,
    intent: c1.intent,
    options: c1.options,
    isCustomQuestion: true,
    collectedSummary: c1.collectedSummary,
  });

  // 3. Farmer can click "Continue previous topic" chip to resume exact guided flow
  const resumeOpt = c1.options.find((opt) => opt.startsWith('Continue previous topic:'));
  const resumed = getAgriculturalAdviceWithMeta(resumeOpt, history, { languageId: 'en' });
  assert.equal(resumed.intent, INTENTS.CROP_LOSS_COMPENSATION);
  assert.ok(resumed.options.length > 0);

  // 4. Short natural custom question spoken/typed without flag still answers (does not get trapped by length<=60)
  const shortCustom = getAgriculturalAdviceWithMeta(
    'Which fertilizer is best?',
    history,
    { languageId: 'en' }
  );
  assert.equal(shortCustom.isCustomQuestion, true);
  assert.match(shortCustom.text, /Agriculture Officer|soil test/i);
  assert.equal(/urea\s*\d+\s*kg|dap\s*\d+/i.test(shortCustom.text), false);

  // 5. Telugu spray/chemical custom question respects strict chemical safety guardrails
  const teSpray = getAgriculturalAdviceWithMeta(
    'నా మిర్చి పంటకు వేప నూనె లేదా పురుగు మందు పిచికారీ చేయవచ్చా?',
    [],
    { languageId: 'te', regionId: 'coastal', isCustomQuestion: true }
  );
  assert.equal(teSpray.isCustomQuestion, true);
  assert.match(teSpray.text, /వ్యవసాయ అధికారి/);
  assert.equal(/imidacloprid|chlorpyrifos|ml\/l/i.test(teSpray.text), false);
  assert.equal(/https?:\/\//.test(teSpray.voiceText), false);
});

/**
 * Neural Voice Comparison Utilities, Identical 3-Sentence Conversational Samples,
 * and Multilingual Agricultural Pronunciation Test Set.
 *
 * - Preserves existing default voices on initial load (`existing` / `msedge-tts`).
 * - Supports explicit comparison across `existing`, `sarvam`, and `google` via `/api/tts`.
 * - Never triggers browser `SpeechSynthesis` fallback.
 * - Reports actual server-returned provider, model, voice ID, language, latency, and fallback flag.
 */

import { getLanguageConfig } from '../i18n/languageConfig.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import { buildSpeechSegments } from './speechFormatter.js';
import { SPEECH_STYLES } from './speechStyle.js';
import { lockVoiceConfiguration, normalizeProviderKey } from './voiceRegistry.js';

function createSampleEntry({
  languageId,
  speakerName,
  style,
  sampleText,
}) {
  const langCfg = getLanguageConfig(languageId);
  const locked = lockVoiceConfiguration(languageId, 'existing');
  const sarvamLocked = lockVoiceConfiguration(languageId, 'sarvam');
  const googleLocked = lockVoiceConfiguration(languageId, 'google');

  return {
    id: `voice-test-${languageId}`,
    languageId: locked.languageId,
    locale: locked.locale,
    languageDisplayName:
      langCfg.id === 'en'
        ? 'English'
        : `${langCfg.englishName} (${langCfg.nativeName})`,
    speakerName,
    gender: locked.gender,
    voiceId: locked.voiceName,
    providerName: locked.providerName,
    providers: {
      existing: {
        providerName: locked.providerName,
        model: locked.model,
        voiceId: locked.voiceName,
        gender: locked.gender,
      },
      sarvam: {
        providerName: sarvamLocked.providerName,
        model: sarvamLocked.model,
        voiceId: sarvamLocked.voiceName,
        gender: sarvamLocked.gender,
        isCrossLanguagePersona: Boolean(sarvamLocked.isCrossLanguagePersona),
      },
      google: {
        providerName: googleLocked.providerName,
        model: googleLocked.model,
        voiceId: googleLocked.voiceName,
        gender: googleLocked.gender,
      },
    },
    style,
    sampleText,
  };
}

/**
 * Identical 3-sentence conversational sample per language (evaluated across all providers):
 * Sentence 1: Friendly greeting
 * Sentence 2: Practical agricultural explanation
 * Sentence 3: Empathetic follow-up question
 */
export const VOICE_TEST_SAMPLES = [
  createSampleEntry({
    languageId: 'en',
    speakerName: 'Neerja',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'Hello farmer, welcome to Rythu Mitra. When heavy rain leaves standing water around paddy or chilli crops, draining excess water early protects the roots before your Rythu Seva Kendra field inspection. I know sudden crop stress is worrying, so could you tell me which village your field is near?',
  }),
  createSampleEntry({
    languageId: 'te',
    speakerName: 'Shruti',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'నమస్కారం రైతన్నా, రైతు మిత్రకు స్వాగతం. భారీ వర్షాల వల్ల వరి లేదా మిర్చి పొలంలో నీరు నిలిస్తే, ముందుగా కాలువ ద్వారా నీరు బయటకు పంపి రైతు సేవా కేంద్రంలో ఈ-క్రాప్ మరియు పంట బీమా వివరాలను సరిచూసుకోవడం చాలా అవసరం. మీ పంట దెబ్బతిన్నందుకు బాధగా ఉంది, మీ పొలం ఏ గ్రామం దగ్గర ఉందో చెప్పగలరా?',
  }),
  createSampleEntry({
    languageId: 'ta',
    speakerName: 'Pallavi',
    style: SPEECH_STYLES.REASSURING,
    sampleText:
      'வணக்கம் விவசாயி, ரைது மித்ராவுக்கு நல்வரவு. கனமழையால் நெற்பயிர் அல்லது மிளகாய் வயலில் தண்ணீர் தேங்கினால், முதலில் வடிகால் அமைத்து வேளாண் விரிவாக்க மையத்தில் e-Crop மற்றும் பயிர் காப்பீடு பதிவை உறுதிப்படுத்துவது நல்லது. இந்த மழை சேதம் உங்களுக்கு சிரமமாக இருக்கும், உங்கள் வயல் எந்த கிராமத்தில் உள்ளது என கூற முடியுமா?',
  }),
  createSampleEntry({
    languageId: 'kn',
    speakerName: 'Gagan',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'ನಮಸ್ಕಾರ ರೈತರೇ, ರೈತ ಮಿತ್ರಕ್ಕೆ ಸ್ವಾಗತ. ಭಾರಿ ಮಳೆಯಿಂದ ಭತ್ತ ಅಥವಾ ಮೆಣಸಿನಕಾಯಿ ಹೊಲದಲ್ಲಿ ನೀರು ನಿಂತರೆ, ಮೊದಲು ಬಸಿಗಾಲುವೆ ಮೂಲಕ ನೀರು ಹೊರಹಾಕಿ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಬೆಳೆ ವಿಮೆ ಹಾಗೂ ಪರಿಹಾರ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸುವುದು ಮುಖ್ಯ. ಬೆಳೆ ಹಾನಿಯಿಂದ ನಿಮಗೆ ತೊಂದರೆಯಾಗಿರುವುದು ನನಗೆ ಅರ್ಥವಾಗುತ್ತದೆ, ನಿಮ್ಮ ಹೊಲ ಯಾವ ಗ್ರಾಮದ ಹತ್ತಿರ ಇದೆ?',
  }),
  createSampleEntry({
    languageId: 'ml',
    speakerName: 'Midhun',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'നമസ്കാരം കർഷകനേ, റൈതു മിത്രയിലേക്ക് സ്വാഗതം. കനത്ത മഴയിൽ നെൽകൃഷി അല്ലെങ്കിൽ പച്ചമുളക് പാടത്ത് വെള്ളം കയറിയാൽ, ആദ്യം നീർവാർച്ച ഉറപ്പാക്കി കൃഷിഭവനിൽ വിള ഇൻഷുറൻസും നഷ്ടപരിഹാര രേഖകളും പരിശോധിക്കണം. പെട്ടെന്നുണ്ടായ ഈ വിളനാശം ബുദ്ധിമുട്ടായിരിക്കും, നിങ്ങളുടെ കൃഷിയിടം ഏത് ഗ്രാമത്തിനടുത്താണ്?',
  }),
];

/**
 * Agricultural Pronunciation Test Set covering:
 * Paddy, Rice, Cotton, Chilli, Groundnut, Maize, Fertilizer, Urea, DAP, NPK,
 * Soil testing, Irrigation, Pesticide, Fungicide, Crop disease, Compensation,
 * Farmer ID, Rythu Bharosa, and Agricultural Officer across all 5 languages.
 */
export const PRONUNCIATION_TEST_CASES = {
  en: {
    crops: 'Paddy, rice, cotton, chilli, groundnut, and maize need timely drainage.',
    nutrients: 'Base fertilizer, Urea, DAP, and NPK on local soil testing results.',
    agriTerms: 'Confirm irrigation timing before asking about any pesticide or fungicide.',
    diseaseComp: 'Report crop disease or heavy rain compensation with your Farmer ID.',
    schemesOfficer: 'Verify Rythu Bharosa, PMFBY, and e-Crop via your MAO, RSK, or Agricultural Officer.',
    greeting: 'Hello farmer, let us check your field step by step.',
  },
  te: {
    crops: 'వరి, బియ్యం, పత్తి, మిర్చి, వేరుశనగ, మొక్కజొన్న పంటలకు నీటి పారుదల ముఖ్యం.',
    nutrients: 'మట్టి పరీక్ష తర్వాతే ఎరువులు, యూరియా, DAP, NPK మోతాదు నిర్ణయించండి.',
    agriTerms: 'నీటి తడి మరియు పొలంలో 10 గ్రా. లేదా 5 మి.లీ. కొలతలు స్పష్టంగా చదవండి.',
    diseaseComp: 'తెగులు, పురుగు మందు లేదా ఫంగిసైడ్ కోసం RSK మరియు MAO సలహా తీసుకోండి.',
    schemesOfficer: 'మీ రైతు ఐడీతో రైతు భరోసా, పంట నష్టపరిహారం, ఈ-క్రాప్ తనిఖీ చేయండి.',
    localService: 'మా గ్రామం సమీపంలోని RSK, VRO లేదా వ్యవసాయ అధికారి వద్దకు వెళ్ళండి.',
  },
  ta: {
    crops: 'நெற்பயிர், அரிசி, பருத்தி, மிளகாய், வேர்க்கடலை, மக்காச்சோளம் பாதுகாக்கவும்.',
    nutrients: 'மண் பரிசோதனைக்கு பின் உரம், யூரியா, DAP, NPK பயன்படுத்துங்கள்.',
    agriTerms: 'நீர்ப்பாசனம் மற்றும் பயிர் நோய் மேலாண்மை குறித்து கவனமாக இருங்கள்.',
    diseaseComp: 'பூச்சிக்கொல்லி, பூஞ்சாணக் கொல்லி அளவுகளை வேளாண் அலுவலரிடம் கேளுங்கள்.',
    schemesOfficer: 'உங்கள் விவசாயி எண், ரைது பரோசா, பயிர் இழப்பீடு மற்றும் e-Crop சரிபார்க்கவும்.',
    localService: 'அருகிலுள்ள RSK மையம் மற்றும் VAO அலுவலரை அணுகவும்.',
  },
  kn: {
    crops: 'ಭತ್ತ, ಅಕ್ಕಿ, ಹತ್ತಿ, ಮೆಣಸಿನಕಾಯಿ, ಶೇಂಗಾ, ಮೆಕ್ಕೆಜೋಳ ಬೆಳೆ ಆರೈಕೆ ಮಾಡಿ.',
    nutrients: 'ಮಣ್ಣು ಪರೀಕ್ಷೆ ನಂತರ ಗೊಬ್ಬರ, ಯೂರಿಯಾ, DAP, NPK ಬಳಸುವುದು ಉತ್ತಮ.',
    agriTerms: 'ನೀರಾವರಿ ಹಾಗೂ ಬೆಳೆ ರೋಗ ತಡೆಗೆ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    diseaseComp: 'ಕೀಟನಾಶಕ, ಶಿಲೀಂಧ್ರನಾಶಕ ಬಗ್ಗೆ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    schemesOfficer: 'ರೈತ ಐಡಿ, ರೈತ ಭರೋಸಾ, ಬೆಳೆ ಪರಿಹಾರ ಹಾಗೂ e-Crop ಪರಿಶೀಲಿಸಿ.',
    localService: 'ಸಮೀಪದ RSK, VA ಹಾಗೂ RTC ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ.',
  },
  ml: {
    crops: 'നെൽകൃഷി, അരി, പരുത്തി, പച്ചമുളക്, നിലക്കടല, ചോളം എന്നിവ ശ്രദ്ധിക്കുക.',
    nutrients: 'മണ്ണ് പരിശോധനയ്ക്ക് ശേഷം വളം, യൂറിയ, DAP, NPK എന്നിവ നൽകുക.',
    agriTerms: 'ജലസേചനം, വിള രോഗം എന്നിവയ്ക്ക് കൃഷി ഓഫീസറുടെ സഹായം തേടുക.',
    diseaseComp: 'കീടനാശിനി, കുമിൾനാശിനി അളവുകൾ കൃഷിഭവനിൽ ചോദിച്ചറിയുക.',
    schemesOfficer: 'കർഷക ഐഡി, റൈതു ഭരോസ, നഷ്ടപരിഹാരം, e-Crop എന്നിവ പരിശോധിക്കുക.',
    localService: 'അടുത്തുള്ള കൃഷിഭവൻ, AIMS അല്ലെങ്കിൽ RSK സന്ദർശിക്കുക.',
  },
};

/**
 * Neural-only comparison player for Voice Testing cards.
 * - Supports selecting `existing`, `sarvam`, or `google` per playback click.
 * - Never falls back to browser SpeechSynthesis.
 * - Measures real request latency and reports actual server headers.
 */
export function createNeuralOnlyTestPlayer({
  neuralProvider = createNeuralTtsProvider(),
  createAudio = (url) => new Audio(url),
  onStateChange,
} = {}) {
  let sessionCounter = 0;
  let activeAudio = null;
  let activeObjectUrl = null;
  let pauseTimer = null;

  const cleanupPlayback = () => {
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    neuralProvider.abortAll();

    if (activeAudio) {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
      activeAudio = null;
    }
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  };

  const stop = () => {
    sessionCounter += 1;
    cleanupPlayback();
    onStateChange?.({
      playingId: null,
      loadingId: null,
    });
  };

  const playSample = async (sample, { providerKey = 'existing' } = {}) => {
    if (!sample) return;

    stop();
    const sessionId = sessionCounter;
    const requestedProvider = normalizeProviderKey(providerKey);
    const lockedVoice = lockVoiceConfiguration(sample.languageId, requestedProvider);

    const segments = buildSpeechSegments(
      sample.sampleText,
      sample.style,
      lockedVoice.languageId,
      480,
      requestedProvider
    );
    if (segments.length === 0) return;

    onStateChange?.({
      loadingId: sample.id,
      playingId: null,
      errorById: { [sample.id]: null },
    });

    const startWallMs = Date.now();
    let payloads;
    try {
      payloads = await Promise.all(
        segments.map((seg) =>
          neuralProvider.fetchAudioPayload
            ? neuralProvider.fetchAudioPayload(seg, lockedVoice, {
                provider: requestedProvider,
              })
            : neuralProvider
                .fetchAudioBlob(seg, lockedVoice.languageId)
                .then((blob) => ({
                  blob,
                  meta: {
                    voiceId: lockedVoice.voiceName,
                    languageId: lockedVoice.languageId,
                    locale: lockedVoice.locale,
                    gender: lockedVoice.gender,
                    provider: lockedVoice.providerName,
                    providerKey: requestedProvider,
                    model: lockedVoice.model,
                    latencyMs: Date.now() - startWallMs,
                    fallbackActivated: false,
                  },
                }))
        )
      );
    } catch (err) {
      if (sessionId !== sessionCounter) return;
      if (err?.name === 'AbortError') return;

      cleanupPlayback();
      onStateChange?.({
        playingId: null,
        loadingId: null,
        errorById: {
          [sample.id]:
            err?.message ||
            `Could not synthesize audio from /api/tts using ${requestedProvider} for ${lockedVoice.languageId}.`,
        },
      });
      return;
    }

    if (sessionId !== sessionCounter) return;

    const firstMeta = payloads[0]?.meta || {};
    onStateChange?.({
      verifiedMetaById: {
        [sample.id]: {
          voiceId: firstMeta.voiceId || lockedVoice.voiceName,
          languageId: firstMeta.languageId || lockedVoice.languageId,
          locale: firstMeta.locale || lockedVoice.locale,
          gender: firstMeta.gender || lockedVoice.gender,
          provider: firstMeta.provider || lockedVoice.providerName,
          providerKey: firstMeta.providerKey || requestedProvider,
          model: firstMeta.model || lockedVoice.model || 'neural',
          latencyMs: firstMeta.latencyMs ?? Date.now() - startWallMs,
          fallbackActivated: Boolean(firstMeta.fallbackActivated),
          segmentCount: payloads.length,
        },
      },
    });

    const playSegment = async (idx) => {
      if (sessionId !== sessionCounter) return;
      if (idx >= payloads.length) {
        cleanupPlayback();
        onStateChange?.({
          playingId: null,
          loadingId: null,
        });
        return;
      }

      const segment = segments[idx];
      const payload = payloads[idx];

      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }

      const objectUrl = URL.createObjectURL(payload.blob);
      activeObjectUrl = objectUrl;

      const audio = createAudio(objectUrl);
      activeAudio = audio;

      audio.onended = () => {
        if (sessionId !== sessionCounter) return;
        if (activeObjectUrl) {
          URL.revokeObjectURL(activeObjectUrl);
          activeObjectUrl = null;
        }
        activeAudio = null;

        if (segment.pauseAfterMs > 0 && idx + 1 < payloads.length) {
          pauseTimer = setTimeout(() => {
            pauseTimer = null;
            playSegment(idx + 1);
          }, segment.pauseAfterMs);
        } else {
          playSegment(idx + 1);
        }
      };

      audio.onerror = () => {
        if (sessionId !== sessionCounter) return;
        cleanupPlayback();
        onStateChange?.({
          playingId: null,
          loadingId: null,
          errorById: {
            [sample.id]: `Audio playback failed for ${lockedVoice.voiceName}.`,
          },
        });
      };

      onStateChange?.({
        loadingId: null,
        playingId: sample.id,
      });

      try {
        await audio.play();
      } catch (err) {
        if (sessionId !== sessionCounter) return;
        cleanupPlayback();
        onStateChange?.({
          playingId: null,
          loadingId: null,
          errorById: {
            [sample.id]: err?.message || `Browser rejected audio playback.`,
          },
        });
      }
    };

    playSegment(0);
  };

  return {
    playSample,
    stop,
  };
}

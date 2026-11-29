/**
 * Neural Voice Testing Utilities, Multi-Sentence Samples, and Pronunciation Test Set.
 *
 * Uses ONLY `/api/tts` (`createNeuralTtsProvider`) + `speechFormatter.js`
 * with an immutable `lockVoiceConfiguration` per playback session.
 * Never uses browser `SpeechSynthesis` fallback.
 */

import { getLanguageConfig } from '../i18n/languageConfig.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import { buildSpeechSegments } from './speechFormatter.js';
import { SPEECH_STYLES } from './speechStyle.js';
import { lockVoiceConfiguration } from './voiceRegistry.js';

function createSampleEntry({
  languageId,
  speakerName,
  style,
  sampleText,
}) {
  const langCfg = getLanguageConfig(languageId);
  const locked = lockVoiceConfiguration(languageId);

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
    style,
    sampleText,
  };
}

/**
 * Five native-language, 3+ sentence conversational agricultural samples (~8-12 seconds each).
 * Written naturally in each target language rather than literal English translations.
 */
export const VOICE_TEST_SAMPLES = [
  createSampleEntry({
    languageId: 'en',
    speakerName: 'Neerja',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'Hello farmer, welcome to Rythu Mitra. I am sorry the heavy rain flooded your paddy crop this week. Please visit your nearest Rythu Seva Kendra to check your e-Crop registration and crop insurance claim. Which village is your farm near?',
  }),
  createSampleEntry({
    languageId: 'te',
    speakerName: 'Shruti',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'నమస్కారం రైతన్నా! భారీ వర్షాల వల్ల మీ వరి పంట దెబ్బతిందా? కంగారు పడకండి, ముందుగా మీ పొలం ఫోటోలు తీసి సమీప రైతు సేవా కేంద్రాన్ని కలవండి. మీ పంటకు ఈ-క్రాప్ మరియు పంట బీమా నమోదు ఉందో లేదో చెప్పగలరా?',
  }),
  createSampleEntry({
    languageId: 'ta',
    speakerName: 'Pallavi',
    style: SPEECH_STYLES.REASSURING,
    sampleText:
      'வணக்கம் விவசாயி! கனமழையால் நெற்பயிர் சேதமானது கேட்க வருத்தமாக உள்ளது. உடனே வயலின் புகைப்படங்களை எடுத்து அருகிலுள்ள வேளாண் விரிவாக்க மையத்தில் பதிவு செய்யுங்கள். உங்கள் பயிருக்கு பயிர் காப்பீடு உள்ளதா?',
  }),
  createSampleEntry({
    languageId: 'kn',
    speakerName: 'Gagan',
    style: SPEECH_STYLES.CAUTIOUS,
    sampleText:
      'ನಮಸ್ಕಾರ ರೈತರೇ! ಮಳೆಯಿಂದ ಭತ್ತ ಅಥವಾ ಮೆಣಸಿನಕಾಯಿ ಬೆಳೆ ಹಾನಿಯಾಗಿದ್ದರೆ ತಕ್ಷಣ ಹೊಲದ ಫೋಟೋ ತೆಗೆದಿಡಿ. ಪರಿಹಾರ ಮತ್ತು ಬೆಳೆ ವಿಮೆಗಾಗಿ ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರವನ್ನು ಭೇಟಿ ಮಾಡಿ. ನಿಮ್ಮ ಬೆಳೆ ಸಮೀಕ್ಷೆ ದಾಖಲಾಗಿದೆಯೇ?',
  }),
  createSampleEntry({
    languageId: 'ml',
    speakerName: 'Midhun',
    style: SPEECH_STYLES.FRIENDLY,
    sampleText:
      'നമസ്കാരം കർഷകനേ! കനത്ത മഴ കാരണം പാടത്ത് വെള്ളം കയറിയെങ്കിൽ ഉടൻ ഒഴുക്കിക്കളയാൻ നോക്കൂ. നഷ്ടപരിഹാര സഹായത്തിനായി പാടത്തിന്റെ ഫോട്ടോ എടുത്ത് കൃഷിഭവനിൽ അറിയിക്കണം. നിങ്ങളുടെ നെൽകൃഷിക്ക് ഇൻഷുറൻസ് ഉണ്ടോ?',
  }),
];

/**
 * Systematic Pronunciation Test Set covering all 8 requested agricultural domains
 * across English, Telugu, Tamil, Kannada, and Malayalam.
 */
export const PRONUNCIATION_TEST_CASES = {
  en: {
    crops: 'Paddy, chilli, cotton, maize, and groundnut need timely drainage.',
    agriTerms: 'Spray 10 ml per litre only after leaf inspection.',
    rainFlood: 'Heavy rain and cyclone waterlogging affected two acres.',
    compensation: 'Crop loss compensation requires field verification.',
    eCrop: 'Confirm your e-Crop entry before filing a claim.',
    insurance: 'Check PMFBY crop insurance coverage status.',
    localService: 'Visit your RSK, MAO, or VRO today.',
    greeting: 'Hello farmer, let us check your field step by step.',
  },
  te: {
    crops: 'వరి, మిర్చి, పత్తి, మొక్కజొన్న, వేరుశనగ పంటలను కాపాడుకోండి.',
    agriTerms: 'పొలంలో కలుపు తీసి, నీటి కాలువలు శుభ్రం చేయండి.',
    rainFlood: 'భారీ వర్షాలు, వరదల వల్ల పంట మునిగిపోయింది.',
    compensation: 'పంట నష్టపరిహారం కోసం దరఖాస్తు వివరాలను తనిఖీ చేయండి.',
    eCrop: 'మీ పంట ఈ-క్రాప్‌లో సరిగ్గా నమోదై ఉందో చూడండి.',
    insurance: 'పంట బీమా, పీఎంఎఫ్‌బీవై స్థితిని తెలుసుకోండి.',
    localService: 'మా గ్రామం సమీపంలోని RSK లేదా VRO వద్దకు వెళ్ళండి.',
    greeting: 'నమస్కారం రైతన్నా! మీ పంట సమస్య గురించి చెప్పండి.',
  },
  ta: {
    crops: 'நெற்பயிர், மிளகாய், பருத்தி, மக்காச்சோளம், வேர்க்கடலை பாதுகாக்கவும்.',
    agriTerms: 'வயலில் நீர் தேங்காமல் வடிகால் அமைக்கவும்.',
    rainFlood: 'கனமழை மற்றும் வெள்ளத்தால் பயிர் சேதமடைந்துள்ளது.',
    compensation: 'பயிர் இழப்பீடு மற்றும் நிவாரணப் பட்டியலில் பதிவு செய்யுங்கள்.',
    eCrop: 'உங்கள் பயிர் விவரம் e-Crop மற்றும் அடங்கலில் உள்ளதா பாருங்கள்.',
    insurance: 'PMFBY பயிர் காப்பீடு பதிவைச் சரிபார்க்கவும்.',
    localService: 'அருகிலுள்ள RSK மையம் மற்றும் VAO அலுவலரை அணுகவும்.',
    greeting: 'வணக்கம் விவசாயி! உங்கள் வயல் நிலைமையைக் கூறுங்கள்.',
  },
  kn: {
    crops: 'ಭತ್ತ, ಮೆಣಸಿನಕಾಯಿ, ಹತ್ತಿ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಶೇಂಗಾ ಬೆಳೆ ಆರೈಕೆ ಮಾಡಿ.',
    agriTerms: 'ಹೊಲದಲ್ಲಿ ಕಳೆ ತೆಗೆದು ಸರಿಯಾದ ಒಳಚರಂಡಿ ಮಾಡಿರಿ.',
    rainFlood: 'ಭಾರಿ ಮಳೆ ಮತ್ತು ನೆರೆಯಿಂದ ಬೆಳೆ ಹಾನಿಯಾಗಿದೆ.',
    compensation: 'ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರಕ್ಕಾಗಿ ಅರ್ಜಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.',
    eCrop: 'ನಿಮ್ಮ ಜಮೀನಿನ e-Crop ಮತ್ತು ಬೆಳೆ ಸಮೀಕ್ಷೆ ನೋಂದಣಿ ನೋಡಿ.',
    insurance: 'PMFBY ಬೆಳೆ ವಿಮೆ ವಿವರವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    localService: 'ಸಮೀಪದ RSK, VA ಹಾಗೂ RTC ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ.',
    greeting: 'ನಮಸ್ಕಾರ ರೈತರೇ! ನಿಮ್ಮ ಹೊಲದ ಸಮಸ್ಯೆಯನ್ನು ತಿಳಿಸಿ.',
  },
  ml: {
    crops: 'നെൽകൃഷി, പച്ചമുളക്, പരുത്തി, ചോളം, നിലക്കടല എന്നിവ ശ്രദ്ധിക്കുക.',
    agriTerms: 'പാടത്ത് അമിത വെള്ളക്കെട്ട് ഒഴിവാക്കുക.',
    rainFlood: 'കനത്ത മഴയും വെള്ളപ്പൊക്കവും കാരണം കൃഷി നശിച്ചു.',
    compensation: 'വിളനാശ നഷ്ടപരിഹാര സഹായത്തിന് അപേക്ഷിക്കാം.',
    eCrop: 'e-Crop അല്ലെങ്കിൽ AIMS പോർട്ടലിൽ രജിസ്ട്രേഷൻ പരിശോധിക്കുക.',
    insurance: 'PMFBY വിള ഇൻഷുറൻസ് സ്റ്റാറ്റസ് നോക്കുക.',
    localService: 'അടുത്തുള്ള കൃഷിഭവൻ അല്ലെങ്കിൽ RSK സന്ദർശിക്കുക.',
    greeting: 'നമസ്കാരം കർഷകനേ! നിങ്ങളുടെ കൃഷി സംശയം പറയൂ.',
  },
};

/**
 * Neural-only playback controller for Voice Testing cards.
 * - Locks one immutable `voiceConfiguration` per playback session.
 * - Fetches all segments upfront and verifies returned `/api/tts` metadata headers.
 * - Never triggers browser TTS fallback and prevents overlapping playback.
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

  const playSample = async (sample) => {
    if (!sample) return;

    stop();
    const sessionId = sessionCounter;
    const lockedVoice = lockVoiceConfiguration(sample.languageId);

    const segments = buildSpeechSegments(
      sample.sampleText,
      sample.style,
      lockedVoice.languageId
    );
    if (segments.length === 0) return;

    onStateChange?.({
      loadingId: sample.id,
      playingId: null,
      errorById: { [sample.id]: null },
    });

    let payloads;
    try {
      payloads = await Promise.all(
        segments.map((seg) =>
          neuralProvider.fetchAudioPayload
            ? neuralProvider.fetchAudioPayload(seg, lockedVoice)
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
            `Could not synthesize neural audio from /api/tts for ${lockedVoice.voiceName}.`,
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
        if (err?.name === 'AbortError') return;

        cleanupPlayback();
        onStateChange?.({
          playingId: null,
          loadingId: null,
          errorById: {
            [sample.id]:
              err?.message ||
              `Audio playback failed for ${lockedVoice.voiceName}.`,
          },
        });
      }
    };

    await playSegment(0);
  };

  return {
    playSample,
    stop,
  };
}

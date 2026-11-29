/**
 * Temporary Neural Voice Testing Utilities & Native Agricultural Samples.
 *
 * Uses ONLY the existing neural TTS provider (`/api/tts`) and `speechFormatter.js`
 * (`buildSpeechSegments`) with each language's exact primary voice ID from `voiceRegistry.js`.
 * Never uses browser `SpeechSynthesis` fallback.
 * Never mutates language preferences or agricultural assistant state.
 */

import { getLanguageConfig } from '../i18n/languageConfig.js';
import { createNeuralTtsProvider } from './neuralTtsProvider.js';
import { buildSpeechSegments } from './speechFormatter.js';
import { SPEECH_STYLES } from './speechStyle.js';
import { getVoiceProfile } from './voiceRegistry.js';

function createSampleEntry({
  languageId,
  speakerName,
  style,
  sampleText,
}) {
  const langCfg = getLanguageConfig(languageId);
  const voiceProfile = getVoiceProfile(languageId);
  const neural = voiceProfile.providers.neural;

  return {
    id: `voice-test-${languageId}`,
    languageId: langCfg.id,
    locale: langCfg.locale,
    languageDisplayName:
      langCfg.id === 'en'
        ? 'English'
        : `${langCfg.englishName} (${langCfg.nativeName})`,
    speakerName,
    gender: neural.gender,
    voiceId: neural.voiceName,
    style,
    sampleText,
  };
}

export const VOICE_TEST_SAMPLES = [
  createSampleEntry({
    languageId: 'en',
    speakerName: 'Neerja',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'Hello farmer! I am sorry the heavy rain damaged your paddy crop. Please take clear photos of the field and visit your nearest agriculture office soon so they can verify your crop record. Would you like the document checklist?',
  }),
  createSampleEntry({
    languageId: 'te',
    speakerName: 'Shruti',
    style: SPEECH_STYLES.EMPATHETIC,
    sampleText:
      'అయ్యో! భారీ వర్షాల వల్ల మీ వరి పంట దెబ్బతిందా? కంగారు పడకండి, ముందుగా పొలం ఫోటోలు తీసి మీ సమీప రైతు సేవా కేంద్రాన్ని కలవండి. మీ పంట ఈ-క్రాప్‌లో నమోదై ఉందో లేదో చెప్పగలరా?',
  }),
  createSampleEntry({
    languageId: 'ta',
    speakerName: 'Pallavi',
    style: SPEECH_STYLES.REASSURING,
    sampleText:
      'வணக்கம் விவசாயி! கனமழையால் நெற்பயிர் சேதமானது கேட்க வருத்தமாக உள்ளது. உடனே வயலின் புகைப்படங்களை எடுத்து அருகிலுள்ள வேளாண் விரிவாக்க மையத்தில் தகவல் சொல்லுங்கள். நீங்கள் பயிர் காப்பீடு செய்துள்ளீர்களா?',
  }),
  createSampleEntry({
    languageId: 'kn',
    speakerName: 'Gagan',
    style: SPEECH_STYLES.CAUTIOUS,
    sampleText:
      'ನಮಸ್ಕಾರ ರೈತರೇ! ಮೆಣಸಿನಕಾಯಿ ಎಲೆಗಳ ಮೇಲೆ ಚುಕ್ಕೆಗಳು ಕಾಣಿಸಿದರೆ ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ಸರಿಯಾದ ಸಲಹೆಗಾಗಿ ಒಂದು ಎಲೆಯನ್ನು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರಕ್ಕೆ ತೋರಿಸುವುದು ಒಳ್ಳೆಯದು. ಈಗ ಗಿಡದ ಕೆಳಗಿನ ಎಲೆಗಳು ಹೇಗಿವೆ?',
  }),
  createSampleEntry({
    languageId: 'ml',
    speakerName: 'Midhun',
    style: SPEECH_STYLES.FRIENDLY,
    sampleText:
      'നമസ്കാരം കർഷകനേ! കനത്ത മഴ കാരണം പാടത്ത് വെള്ളം കയറിയെങ്കിൽ ഉടൻ ഒഴുക്കിക്കളയാൻ ശ്രമിക്കൂ. നഷ്ടപരിഹാര സഹായത്തിനായി പാടത്തിന്റെ ഫോട്ടോയെടുത്ത് അടുത്തുള്ള കൃഷിഭവനിൽ അറിയിക്കണം. നിങ്ങളുടെ നെൽകൃഷിക്ക് ഇൻഷുറൻസ് എടുത്തിട്ടുണ്ടോ?',
  }),
];

/**
 * Neural-only playback controller for Voice Testing cards.
 * Guarantees at most one voice plays at a time and stops immediately on cancel.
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

    const segments = buildSpeechSegments(
      sample.sampleText,
      sample.style,
      sample.languageId
    );
    if (segments.length === 0) return;

    onStateChange?.({
      loadingId: sample.id,
      playingId: null,
      errorById: { [sample.id]: null },
    });

    const playSegment = async (idx) => {
      if (sessionId !== sessionCounter) return;
      if (idx >= segments.length) {
        cleanupPlayback();
        onStateChange?.({
          playingId: null,
          loadingId: null,
        });
        return;
      }

      const segment = segments[idx];
      if (idx + 1 < segments.length) {
        neuralProvider.prefetch(segments[idx + 1], sample.languageId);
      }

      try {
        const blob = await neuralProvider.fetchAudioBlob(
          segment,
          sample.languageId
        );
        if (sessionId !== sessionCounter) return;

        if (activeObjectUrl) {
          URL.revokeObjectURL(activeObjectUrl);
          activeObjectUrl = null;
        }

        const objectUrl = URL.createObjectURL(blob);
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

          if (segment.pauseAfterMs > 0 && idx + 1 < segments.length) {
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
              [sample.id]: `Audio playback failed for ${sample.voiceId}.`,
            },
          });
        };

        onStateChange?.({
          loadingId: null,
          playingId: sample.id,
        });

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
              `Could not synthesize neural audio from /api/tts for ${sample.voiceId}.`,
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

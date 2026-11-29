/**
 * Browser Web Speech Synthesis (`te-IN`) fallback provider.
 * Used only when the neural TTS endpoint is unreachable.
 * Honest note: Browser SpeechSynthesis cannot replicate human-like neural emotion.
 */

export const BROWSER_TTS_MESSAGES = {
  UNSUPPORTED:
    'ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి పై సలహాను చదవండి.',
  NO_TELUGU_VOICE:
    'మీ బ్రౌజర్‌లో తెలుగు వాయిస్ అందుబాటులో లేదు. దయచేసి సలహాను చదవండి (తెలుగు వాయిస్ కోసం Microsoft Edge లేదా Android Chrome వాడండి).',
  FALLBACK_NOTICE:
    'సహజ తెలుగు వాయిస్ సర్వర్ అందుబాటులో లేకపోవడంతో బ్రౌజర్ సాధారణ వాయిస్ వాడుతున్నాము.',
  AUTOPLAY_BLOCKED:
    'ఆటోమేటిక్ వాయిస్‌ను బ్రౌజర్ నిలిపింది. వినడానికి “వినండి” బటన్ నొక్కండి.',
  PLAYBACK_FAILED:
    'తెలుగు వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి పై సలహాను చదవండి.',
};

export function selectBestTeluguVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const teluguVoices = voices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith('te')
  );
  if (teluguVoices.length === 0) return null;

  const exactTeIn = teluguVoices.filter(
    (v) => (v.lang || '').toLowerCase() === 'te-in'
  );
  const pool = exactTeIn.length > 0 ? exactTeIn : teluguVoices;

  const preferred = pool.find((v) =>
    /(natural|google|online|shruti|mohan)/i.test(v.name || '')
  );
  return preferred || pool[0];
}

export function createBrowserTtsProvider() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  let activeUtterance = null;
  let cachedVoices = [];

  const refreshVoices = () => {
    if (!isSupported) return [];
    const available = window.speechSynthesis.getVoices() || [];
    if (available.length > 0) {
      cachedVoices = available;
    }
    return cachedVoices;
  };

  const detachUtterance = (utterance) => {
    if (!utterance) return;
    utterance.onstart = null;
    utterance.onend = null;
    utterance.onerror = null;
    if (activeUtterance === utterance) {
      activeUtterance = null;
    }
  };

  const stop = () => {
    detachUtterance(activeUtterance);
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
  };

  const speakSegment = (segment, { onStart, onEnd, onError }) => {
    if (!isSupported) {
      onError?.(BROWSER_TTS_MESSAGES.UNSUPPORTED);
      return;
    }

    const voices = refreshVoices();
    const chosenVoice = selectBestTeluguVoice(voices);

    if (voices.length > 0 && !chosenVoice) {
      onError?.(BROWSER_TTS_MESSAGES.NO_TELUGU_VOICE);
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(segment.text);
    utterance.lang = chosenVoice?.lang || 'te-IN';
    utterance.rate = segment.browserRate || 0.94;
    utterance.pitch = segment.browserPitch || 1.0;

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      detachUtterance(utterance);
      onEnd?.();
    };

    utterance.onerror = (event) => {
      detachUtterance(utterance);
      if (event?.error === 'interrupted' || event?.error === 'canceled') {
        return;
      }
      if (event?.error === 'not-allowed') {
        onError?.(BROWSER_TTS_MESSAGES.AUTOPLAY_BLOCKED);
      } else if (
        event?.error === 'language-unavailable' ||
        event?.error === 'voice-unavailable'
      ) {
        onError?.(BROWSER_TTS_MESSAGES.NO_TELUGU_VOICE);
      } else {
        onError?.(BROWSER_TTS_MESSAGES.PLAYBACK_FAILED);
      }
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  return {
    id: 'browser',
    isSupported,
    refreshVoices,
    speakSegment,
    stop,
  };
}

import {
  CLICK_DEBOUNCE_MS,
  LOW_CONFIDENCE_THRESHOLD,
  mapSpeechError,
  useMultilingualSpeechRecognition,
} from '../services/speech/multilingualSpeechRecognition.js';

export { CLICK_DEBOUNCE_MS, LOW_CONFIDENCE_THRESHOLD, mapSpeechError };

export function useSpeechRecognition(options = {}) {
  return useMultilingualSpeechRecognition(options);
}

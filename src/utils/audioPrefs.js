import { DEFAULT_AUDIO_PREFS } from '../config/audioOptions.js';

const STORAGE_KEY = 'ytm-audio';

export const readAudioPrefs = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    const gains = Array.isArray(stored.eqGains) && stored.eqGains.length === DEFAULT_AUDIO_PREFS.eqGains.length
      ? stored.eqGains
      : DEFAULT_AUDIO_PREFS.eqGains;
    return { ...DEFAULT_AUDIO_PREFS, ...stored, eqGains: gains };
  } catch {
    return { ...DEFAULT_AUDIO_PREFS };
  }
};

export const saveAudioPrefs = (prefs) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Sin almacenamiento: las preferencias duran solo la sesión
  }
};

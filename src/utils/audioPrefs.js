import { DEFAULT_AUDIO_PREFS } from '../config/audioOptions.js';
import { AUDIO_KEY, readAccountJson, writeAccountJson } from './accountStorage.js';

// Velocidad y ecualizador se guardan por cuenta, igual que el resto de la configuración
export const readAudioPrefs = () => {
  const stored = readAccountJson(AUDIO_KEY);
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_AUDIO_PREFS };
  const gains =
    Array.isArray(stored.eqGains) && stored.eqGains.length === DEFAULT_AUDIO_PREFS.eqGains.length
      ? stored.eqGains
      : DEFAULT_AUDIO_PREFS.eqGains;
  return { ...DEFAULT_AUDIO_PREFS, ...stored, eqGains: gains };
};

export const saveAudioPrefs = (prefs) => writeAccountJson(AUDIO_KEY, prefs);

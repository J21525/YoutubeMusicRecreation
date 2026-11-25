import { DEFAULT_NOW_PLAYING } from '../config/nowPlayingOptions.js';
import {
  CARD_SIZE_OPTIONS,
  DEFAULT_SETTINGS,
  DENSITY_OPTIONS,
  TEXT_SIZE_OPTIONS,
} from '../config/settingsOptions.js';

const STORAGE_KEY = 'ytm-settings';

export const readStoredSettings = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    // La configuración de la pantalla de reproducción es un objeto anidado: se mezcla por niveles
    // para que una opción nueva aparezca con su valor por defecto en ajustes ya guardados.
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      nowPlaying: {
        ...DEFAULT_NOW_PLAYING,
        ...stored.nowPlaying,
        elements: { ...DEFAULT_NOW_PLAYING.elements, ...stored.nowPlaying?.elements },
      },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Sin almacenamiento disponible (modo privado, etc.): la configuración dura solo la sesión
  }
};

const findOption = (options, value) => options.find((option) => option.value === value) ?? options[1] ?? options[0];

// Traduce la configuración a atributos y variables CSS del <html>
export const applySettingsToDocument = (settings) => {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.style.setProperty('--text-scale', String(findOption(TEXT_SIZE_OPTIONS, settings.textSize).scale));

  const density = findOption(DENSITY_OPTIONS, settings.density);
  root.style.setProperty('--row-pad-y', `${density.rowPadY}px`);
  root.style.setProperty('--row-cover', `${density.rowCover}px`);

  const cardSize = findOption(CARD_SIZE_OPTIONS, settings.cardSize);
  root.style.setProperty('--card-min', `${cardSize.min}px`);
  root.style.setProperty('--card-width', `${cardSize.width}px`);
};

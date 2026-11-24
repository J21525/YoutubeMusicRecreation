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
    return { ...DEFAULT_SETTINGS, ...stored };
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

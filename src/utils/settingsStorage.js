import { DEFAULT_NOW_PLAYING } from '../config/nowPlayingOptions.js';
import { SETTINGS_KEY, readAccountJson, writeAccountJson } from './accountStorage.js';
import {
  CARD_SIZE_OPTIONS,
  DEFAULT_SETTINGS,
  DENSITY_OPTIONS,
  TEXT_SIZE_OPTIONS,
} from '../config/settingsOptions.js';

// La configuración se guarda POR CUENTA (ver accountStorage.js): cada usuario de Navidrome
// tiene la suya en este dispositivo. Sin cuenta activa se usan los valores por defecto.
export const readStoredSettings = () => {
  const stored = readAccountJson(SETTINGS_KEY);
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_SETTINGS };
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
};

export const saveSettings = (settings) => writeAccountJson(SETTINGS_KEY, settings);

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

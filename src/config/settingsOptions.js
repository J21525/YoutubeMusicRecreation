// Opciones de la pestaña de configuración. Cada opción trae los valores que se aplican a la página:
// así agregar una opción nueva es agregar una línea aquí (y, si es un tema, un bloque en themes.css).

import { DEFAULT_NOW_PLAYING } from './nowPlayingOptions.js';

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  textSize: 'md',
  density: 'normal',
  cardSize: 'md',
  useCache: true,
  autoQueue: false,
  nowPlaying: DEFAULT_NOW_PLAYING,
};

// "colors" solo sirve para dibujar la muestra del tema en el diálogo
export const THEME_OPTIONS = [
  { value: 'dark', label: 'Oscuro', colors: ['#000000', '#212121', '#ffffff'] },
  { value: 'midnight', label: 'Medianoche', colors: ['#070b16', '#172036', '#8fb0ff'] },
  { value: 'forest', label: 'Bosque', colors: ['#060b08', '#17251c', '#6fdc97'] },
  { value: 'wine', label: 'Vino', colors: ['#0d0609', '#2a1219', '#ff8fa3'] },
  { value: 'light', label: 'Claro', colors: ['#f5f5f7', '#ffffff', '#121212'] },
];

export const TEXT_SIZE_OPTIONS = [
  { value: 'sm', label: 'Pequeño', scale: 0.9 },
  { value: 'md', label: 'Normal', scale: 1 },
  { value: 'lg', label: 'Grande', scale: 1.15 },
  { value: 'xl', label: 'Muy grande', scale: 1.3 },
];

export const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Compacta', rowPadY: 2, rowCover: 32 },
  { value: 'normal', label: 'Normal', rowPadY: 6, rowCover: 44 },
  { value: 'spacious', label: 'Amplia', rowPadY: 12, rowCover: 56 },
];

export const CARD_SIZE_OPTIONS = [
  { value: 'sm', label: 'Pequeñas', min: 130, width: 150 },
  { value: 'md', label: 'Medianas', min: 150, width: 180 },
  { value: 'lg', label: 'Grandes', min: 190, width: 220 },
];

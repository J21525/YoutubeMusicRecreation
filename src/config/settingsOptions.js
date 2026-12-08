// Opciones de la pestaña de configuración. Cada opción trae los valores que se aplican a la página:
// así agregar una opción nueva es agregar una línea aquí (y, si es un tema, un bloque en themes.css).

import { DEFAULT_NOW_PLAYING } from './nowPlayingOptions.js';
import { DEFAULT_TRANSCODING } from './transcodingOptions.js';

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  textSize: 'md',
  density: 'normal',
  cardSize: 'md',
  useCache: true,
  autoQueue: false,
  videoMatching: 'exact', // 'exact' = el nombre debe ser igual; 'flexible' = ignora remaster, paréntesis y artista
  videoQuality: 'auto', // 'auto' (versión ligera en mini y columna izquierda) | 'saver' (siempre ligera) | 'original'
  videoLoadMode: 'auto', // 'auto' (no carga con conexión lenta) | 'always' | 'manual' (solo al pulsar «Cargar video»)
  audioWaitsVideo: false, // el audio se pausa mientras el video carga
  videoWaitsAudio: false, // el video se detiene mientras el audio carga
  videoShowInfo: true, // mostrar título y datos junto al video de la columna izquierda
  videoSize: 'normal',
  musicVideos: true, // mostrar el video musical (si existe) en lugar de la carátula
  nowPlaying: DEFAULT_NOW_PLAYING,
  transcoding: DEFAULT_TRANSCODING,
  // Personalización avanzada. 'theme' significa "usar el color de la paleta elegida"
  accent: 'theme',
  bgColor: 'theme',
  wallpaper: 'none', // 'none' | id de un fondo incluido | 'custom' (foto propia)
  wallpaperRev: 0, // sube cada vez que se cambia la foto propia, para volver a aplicarla
  fontBody: 'default',
  fontHeading: 'default',
  fontPlayer: 'default',
  fontLyrics: 'default',
  playerStyle: 'classic',
  listStyle: 'rows',
  coverShape: 'rounded',
  radius: 'normal',
  motion: 'full',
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

// Colores de acento predefinidos (además del color de la paleta y uno libre)
export const ACCENT_PRESETS = ['#ff5a7a', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
export const BACKGROUND_PRESETS = ['#000000', '#0b0f1a', '#14101f', '#10201a', '#2a1218', '#1c1c1c', '#f5f5f7', '#fdf6e3'];

// Tipografías: solo pilas de fuentes del sistema (no descargan nada, funcionan sin conexión)
export const FONT_OPTIONS = [
  { value: 'default', label: 'Predeterminada', stack: 'Roboto, Arial, sans-serif' },
  { value: 'system', label: 'Sistema', stack: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
  { value: 'serif', label: 'Con serifa', stack: 'Georgia, "Times New Roman", serif' },
  { value: 'mono', label: 'Monoespaciada', stack: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace' },
  { value: 'rounded', label: 'Redondeada', stack: 'ui-rounded, "Nunito", "Varela Round", "Trebuchet MS", sans-serif' },
  { value: 'humanist', label: 'Humanista', stack: '"Trebuchet MS", "Gill Sans", Calibri, sans-serif' },
  { value: 'script', label: 'Manuscrita', stack: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive' },
];

export const PLAYER_STYLE_OPTIONS = [
  { value: 'classic', label: 'Clásica' },
  { value: 'floating', label: 'Flotante' },
  { value: 'glass', label: 'Cristal' },
  { value: 'compact', label: 'Compacta' },
  { value: 'accent', label: 'Con acento' },
];

export const LIST_STYLE_OPTIONS = [
  { value: 'rows', label: 'Filas' },
  { value: 'zebra', label: 'Cebra' },
  { value: 'cards', label: 'Tarjetas' },
  { value: 'lines', label: 'Líneas' },
  { value: 'minimal', label: 'Sin portadas' },
];

export const COVER_SHAPE_OPTIONS = [
  { value: 'square', label: 'Cuadradas', radius: '0px' },
  { value: 'rounded', label: 'Redondeadas', radius: '8px' },
  { value: 'circle', label: 'Circulares', radius: '50%' },
];

export const RADIUS_OPTIONS = [
  { value: 'sharp', label: 'Rectas', radius: '2px' },
  { value: 'normal', label: 'Normales', radius: '12px' },
  { value: 'round', label: 'Muy redondas', radius: '24px' },
];

export const MOTION_OPTIONS = [
  { value: 'full', label: 'Completas' },
  { value: 'reduced', label: 'Reducidas' },
];

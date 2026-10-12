// Videos musicales: archivos de la carpeta /MusicVideos (junto a /src) que se emparejan con las canciones por su nombre.
// El servidor web la publica en esta ruta (ver README de la carpeta / configuración de nginx y Vite).
export const MUSIC_VIDEOS_URL = '/music-videos';

// Formatos que los navegadores reproducen sin plugins. (.mkv y .avi NO funcionan: conviértelos a .mp4)
export const VIDEO_EXTENSIONS = ['mp4', 'm4v', 'webm', 'mov'];

// Ajuste manual de sincronía: se guarda por archivo en este dispositivo
export const SYNC_ADJUST_STEPS = [-1, -0.1, 0.1, 1];

// Tamaño del video en la columna izquierda (multiplica el ancho de la carátula)
export const VIDEO_SIZE_OPTIONS = [
  { value: 'small', label: 'Pequeño', scale: 1.3 },
  { value: 'normal', label: 'Normal', scale: 1.7 },
  { value: 'large', label: 'Grande', scale: 2.2 },
];

export const VIDEO_QUALITY_OPTIONS = [
  { value: 'auto', label: 'Automática' },
  { value: 'saver', label: 'Ahorro' },
  { value: 'original', label: 'Original' },
];

export const VIDEO_LOAD_OPTIONS = [
  { value: 'auto', label: 'Automática' },
  { value: 'always', label: 'Siempre' },
  { value: 'manual', label: 'Manual' },
];

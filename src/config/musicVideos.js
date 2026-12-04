// Videos musicales: archivos de la carpeta /MusicVideos (junto a /src) que se emparejan con las canciones por su nombre.
// El servidor web la publica en esta ruta (ver README de la carpeta / configuración de nginx y Vite).
export const MUSIC_VIDEOS_URL = '/music-videos';

// Formatos que los navegadores reproducen sin plugins. (.mkv y .avi NO funcionan: conviértelos a .mp4)
export const VIDEO_EXTENSIONS = ['mp4', 'm4v', 'webm', 'mov'];

// Ajuste manual de sincronía: se guarda por archivo en este dispositivo
export const SYNC_ADJUST_STEPS = [-1, -0.1, 0.1, 1];

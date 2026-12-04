import { MUSIC_VIDEOS_URL, VIDEO_EXTENSIONS } from '../config/musicVideos.js';
import { dbGet, dbSet } from './appDb.js';
import { buildVideoIndex } from '../utils/musicVideoMatching.js';

// Lee la lista de archivos de /MusicVideos. Espera el JSON de "autoindex" de nginx (o el del plugin de Vite):
//   [{ "name": "Artista - Título.mp4", "type": "file", ... }, ...]
// Si el servidor no está configurado (o no hay carpeta) devuelve un índice vacío y la app sigue con las carátulas.
export const loadVideoIndex = async () => {
  try {
    const response = await fetch(`${MUSIC_VIDEOS_URL}/`, { headers: { Accept: 'application/json' }, cache: 'no-cache' });
    if (!response.ok) return buildVideoIndex([], MUSIC_VIDEOS_URL);
    const list = await response.json();
    const files = (Array.isArray(list) ? list : []).filter(
      (item) =>
        item?.type !== 'directory' &&
        typeof item?.name === 'string' &&
        VIDEO_EXTENSIONS.includes(item.name.split('.').pop().toLowerCase()),
    );
    return buildVideoIndex(files, MUSIC_VIDEOS_URL);
  } catch {
    return buildVideoIndex([], MUSIC_VIDEOS_URL);
  }
};

/* ---------- Ajuste manual de sincronía (por archivo, en este dispositivo) ---------- */

const OFFSETS_KEY = 'video-offsets';

export const readVideoAdjust = (fileName) => dbGet(OFFSETS_KEY)?.[fileName] ?? 0;

export const saveVideoAdjust = (fileName, seconds) => {
  const offsets = { ...(dbGet(OFFSETS_KEY) ?? {}) };
  if (seconds === 0) delete offsets[fileName];
  else offsets[fileName] = Math.round(seconds * 10) / 10;
  dbSet(OFFSETS_KEY, offsets);
};

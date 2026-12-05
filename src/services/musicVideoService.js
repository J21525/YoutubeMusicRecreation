import { MUSIC_VIDEOS_URL, VIDEO_EXTENSIONS } from '../config/musicVideos.js';
import { dbDelete, dbGet, dbSet } from './appDb.js';
import { buildVideoIndex, parseVideoPath } from '../utils/musicVideoMatching.js';

// Catálogo de videos. La carpeta /MusicVideos se recorre una vez (Artista → Álbum → archivos) leyendo el JSON de
// "autoindex" de nginx (o del plugin de Vite): [{ name, type: 'file'|'directory', mtime, size }].
// Solo se piden las carpetas, nunca los videos, y el resultado se guarda en la base de datos interna:
// la siguiente visita usa la copia al instante y la actualiza en segundo plano si tiene más de 10 minutos.

const CATALOG_KEY = 'video-catalog';
const CATALOG_TTL_MS = 10 * 60 * 1000;
const WALK_CONCURRENCY = 6;
const MAX_DEPTH = 3; // Artista / Álbum / (disco) / archivo

const dirUrl = (segments) =>
  `${MUSIC_VIDEOS_URL}/${segments.map((segment) => encodeURIComponent(segment)).join('/')}${segments.length ? '/' : ''}`;

const fetchDirectory = async (segments) => {
  try {
    const response = await fetch(dirUrl(segments), { headers: { Accept: 'application/json' }, cache: 'no-cache' });
    if (!response.ok) return [];
    const list = await response.json();
    return Array.isArray(list) ? list.filter((item) => typeof item?.name === 'string') : [];
  } catch {
    return [];
  }
};

const isVideoFile = (name) => VIDEO_EXTENSIONS.includes(name.split('.').pop().toLowerCase());

// Recorre las carpetas con un máximo de 6 peticiones a la vez
const walkLibrary = async () => {
  const entries = [];
  const queue = [[]];

  const worker = async () => {
    while (queue.length > 0) {
      const segments = queue.shift();
      // eslint-disable-next-line no-await-in-loop
      const items = await fetchDirectory(segments);
      items.forEach((item) => {
        if (item.type === 'directory') {
          if (segments.length < MAX_DEPTH) queue.push([...segments, item.name]);
        } else if (isVideoFile(item.name)) {
          const path = [...segments, item.name];
          entries.push({
            ...parseVideoPath(path, { mtime: Date.parse(item.mtime) || 0 }),
            url: `${MUSIC_VIDEOS_URL}/${path.map((segment) => encodeURIComponent(segment)).join('/')}`,
          });
        }
      });
    }
  };

  await Promise.all(Array.from({ length: WALK_CONCURRENCY }, worker));
  return entries;
};

const refreshCatalog = async () => {
  const entries = await walkLibrary();
  dbSet(CATALOG_KEY, { fetchedAt: Date.now(), entries });
  return entries;
};

let indexPromise = null;

// Índice de búsqueda (una sola vez por sesión). Con copia guardada responde al instante.
export const getVideoIndex = () => {
  if (!indexPromise) {
    indexPromise = (async () => {
      const cached = dbGet(CATALOG_KEY);
      if (cached?.entries) {
        if (Date.now() - cached.fetchedAt > CATALOG_TTL_MS) refreshCatalog().catch(() => {});
        return buildVideoIndex(cached.entries);
      }
      return buildVideoIndex(await refreshCatalog());
    })();
  }
  return indexPromise;
};

// Botón "Recargar": olvida la copia para volver a recorrer las carpetas
export const resetVideoCatalog = () => {
  indexPromise = null;
  dbDelete(CATALOG_KEY);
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

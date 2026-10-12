import { MUSIC_VIDEOS_URL, VIDEO_EXTENSIONS } from '../config/musicVideos.js';
import { dbDelete, dbGet, dbSet } from './appDb.js';
import { buildVideoIndex, parseVideoPath } from '../utils/musicVideoMatching.js';

// Catálogo de videos. La carpeta /MusicVideos se recorre (Artista → Álbum → archivos) leyendo el JSON de
// "autoindex" de nginx (o del plugin de Vite): [{ name, type: 'file'|'directory', mtime, size }].
// Solo se piden las carpetas, nunca los videos. El recorrido es MANUAL (botón "Sincronizar videos"): el resultado se
// guarda en la base de datos interna y la app lo usa siempre, sin volver a recorrer nada por su cuenta.

const CATALOG_KEY = 'video-catalog';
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

const LITE_PATTERN = /\.lite(\.[^./]+)$/i;
const withoutExtension = (path) => path.join('/').replace(/\.[^./]+$/, '');

// Recorre las carpetas con un máximo de 6 peticiones a la vez
const walkLibrary = async () => {
  const found = [];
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
          found.push({
            ...parseVideoPath(path, { mtime: Date.parse(item.mtime) || 0, size: Number(item.size) || 0 }),
            url: `${MUSIC_VIDEOS_URL}/${path.map((segment) => encodeURIComponent(segment)).join('/')}`,
          });
        }
      });
    }
  };

  await Promise.all(Array.from({ length: WALK_CONCURRENCY }, worker));

  // "Título.lite.mp4" es la versión ligera de "Título.mp4": no es un video aparte, se vincula al original
  const originals = new Map();
  const lites = [];
  found.forEach((entry) => {
    if (LITE_PATTERN.test(entry.fileName)) lites.push(entry);
  });
  found.forEach((entry) => {
    if (!LITE_PATTERN.test(entry.fileName)) originals.set(withoutExtension(entry.path), entry);
  });
  lites.forEach((lite) => {
    const baseName = lite.fileName.replace(LITE_PATTERN, '');
    const original = originals.get([...lite.path.slice(0, -1), baseName].join('/'));
    if (original) original.liteUrl = lite.url;
  });
  return [...originals.values()];
};

let indexPromise = null;

// Recorre la carpeta de videos y guarda el catálogo. SOLO se llama desde "Sincronizar videos" (Biblioteca → Estadísticas):
// ya no hay búsqueda automática al abrir la app ni al agregar archivos.
export const refreshVideoCatalog = async () => {
  const entries = await walkLibrary();
  dbSet(CATALOG_KEY, { fetchedAt: Date.now(), entries });
  indexPromise = null; // el próximo índice se arma con el catálogo nuevo
  return entries;
};

export const getCatalogInfo = () => {
  const cached = dbGet(CATALOG_KEY);
  return { fetchedAt: cached?.fetchedAt ?? null, count: cached?.entries?.length ?? 0 };
};

// Índice de búsqueda (una sola vez por sesión), armado con el catálogo guardado. Sin catálogo el índice está vacío.
export const getVideoIndex = () => {
  if (!indexPromise) indexPromise = Promise.resolve(buildVideoIndex(dbGet(CATALOG_KEY)?.entries ?? []));
  return indexPromise;
};

/* ---------- Ajuste manual de sincronía (por archivo, en este dispositivo) ---------- */

const OFFSETS_KEY = 'video-offsets';

export const readVideoAdjust = (key) => dbGet(OFFSETS_KEY)?.[key] ?? 0;

export const saveVideoAdjust = (key, seconds) => {
  const offsets = { ...(dbGet(OFFSETS_KEY) ?? {}) };
  if (seconds === 0) delete offsets[key];
  else offsets[key] = Math.round(seconds * 10) / 10;
  dbSet(OFFSETS_KEY, offsets);
};

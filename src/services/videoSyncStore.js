import { dbGet, dbSet } from './appDb.js';

// Datos de los videos en la base de datos interna:
//  video-sync  → resultado del análisis de audio por video:  { status, offset, rate, confidence, songId, ... }
//  video-meta  → duración y tamaño conocidos por video:      { duration, size, mtime }
// La clave es la ruta del archivo dentro de MusicVideos ("Artista/Álbum/Título.mp4").

const SYNC_KEY = 'video-sync';
const META_KEY = 'video-meta';

// A partir de esta confianza (0 a 1) la sincronía automática se aplica sola
export const SYNC_OK_CONFIDENCE = 0.55;

export const readSyncMap = () => dbGet(SYNC_KEY) ?? {};
export const writeSyncMap = (map) => dbSet(SYNC_KEY, map);
export const readMetaMap = () => dbGet(META_KEY) ?? {};
export const writeMetaMap = (map) => dbSet(META_KEY, map);

// Momento del video que corresponde al instante 0 del audio, y su velocidad: videoTime = offset + audioTime × rate.
// Mandan las etiquetas del nombre ([offset=…], [rate=…]); si no hay ninguna se usa la sincronía automática (si es confiable).
export const getVideoTiming = (video) => {
  if (video.offset !== null || video.rate !== null) return { offset: video.offset ?? 0, rate: video.rate ?? 1, source: 'tag' };
  const sync = readSyncMap()[video.key];
  if (sync?.status === 'ok') return { offset: sync.offset, rate: sync.rate, source: 'auto' };
  return { offset: 0, rate: 1, source: 'none' };
};

// Resumen de la colección para el panel de Biblioteca
export const summarizeVideos = (entries) => {
  const syncMap = readSyncMap();
  const metaMap = readMetaMap();
  const summary = { count: entries.length, knownDuration: 0, knownCount: 0, ok: 0, low: 0, noSong: 0, failed: 0, manual: 0, pending: 0 };

  entries.forEach((entry) => {
    const meta = metaMap[entry.key];
    if (meta?.duration) {
      summary.knownDuration += meta.duration;
      summary.knownCount += 1;
    }
    const record = syncMap[entry.key];
    if (!record || record.mtime !== entry.mtime) summary.pending += 1;
    else if (record.status === 'ok') summary.ok += 1;
    else if (record.status === 'low') summary.low += 1;
    else if (record.status === 'no-song') summary.noSong += 1;
    else if (record.status === 'manual') summary.manual += 1;
    else summary.failed += 1;
  });
  return summary;
};

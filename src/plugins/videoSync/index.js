import { getStreamUrl } from '../../services/navidromeClient.js';
import { deleteImage, getImageUrl, saveImage } from '../../services/appDb.js';
import { refreshVideoCatalog } from '../../services/musicVideoService.js';
import {
  SYNC_OK_CONFIDENCE,
  readMetaMap,
  readSyncMap,
  writeMetaMap,
  writeSyncMap,
} from '../../services/videoSyncStore.js';
import { resolveVideoSong, clearVideoSongCache } from '../../services/videoSongResolver.js';
import { buildVideoIndex } from '../../utils/musicVideoMatching.js';
import { alignInWorker, stopAlignWorker } from './alignClient.js';
import { decodeToMono, fetchBytes } from './audioDecode.js';
import { probeVideo } from './videoProbe.js';

// PLUGIN "Sincronizar videos". Se ejecuta SOLO cuando la persona lo pide (Estadísticas → Biblioteca):
//  1. Recorre la carpeta MusicVideos y actualiza el catálogo (detecta videos nuevos, cambiados y borrados).
//  2. Lee la duración de cada video nuevo y guarda su miniatura (la usan las tarjetas, sin descargar nada más).
//  3. Para cada video busca su canción en Navidrome, compara el audio de ambos y guarda el desfase y la velocidad
//     (videoTime = offset + audioTime × rate). El reproductor los aplica solo.
// Todo se guarda en la base de datos interna. Los videos NO se reproducen aquí: solo se analiza su audio.

const MAX_VIDEO_BYTES = 400 * 1024 * 1024;
const PROBE_CONCURRENCY = 2;

const thumbnailId = (key) => `vthumb:${key}`;

const throwIfAborted = (signal) => {
  if (signal?.aborted) throw new DOMException('Sincronización cancelada', 'AbortError');
};

const runPool = async (items, size, task) => {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(size, queue.length) }, async () => {
      while (queue.length > 0) {
        // eslint-disable-next-line no-await-in-loop
        await task(queue.shift());
      }
    }),
  );
};

// Descarga la canción en una versión ligera (mp3 96 kbps) para compararla; si el servidor no puede convertirla, usa el original
const fetchSongAudio = async (songId, signal) => {
  try {
    return await fetchBytes(getStreamUrl(songId, { format: 'mp3', maxBitRate: 96 }), { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return fetchBytes(getStreamUrl(songId), { signal });
  }
};

const analyzeEntry = async (index, entry, signal, report) => {
  const base = { analyzedAt: Date.now(), mtime: entry.mtime, size: entry.size };

  if (entry.offset !== null || entry.rate !== null) {
    return { ...base, status: 'manual', message: 'El nombre del archivo ya trae offset o rate.' };
  }
  if (entry.size > MAX_VIDEO_BYTES) {
    return { ...base, status: 'failed', message: 'El archivo supera los 400 MB: reconviértelo a 720p.' };
  }

  report('Buscando la canción en Navidrome…');
  const song = await resolveVideoSong(index, entry);
  throwIfAborted(signal);
  if (!song) return { ...base, status: 'no-song', message: 'No se encontró la canción en Navidrome.' };

  report('Descargando el audio de la canción…');
  const songAudio = await decodeToMono(await fetchSongAudio(song.id, signal));
  throwIfAborted(signal);

  report('Descargando el video para analizar su audio…');
  const videoBytes = await fetchBytes(entry.url, { signal, onProgress: (fraction) => report(`Descargando el video… ${Math.round(fraction * 100)} %`) });
  throwIfAborted(signal);

  report('Decodificando el audio del video…');
  let videoAudio;
  try {
    videoAudio = await decodeToMono(videoBytes);
  } catch {
    return { ...base, status: 'failed', songId: song.id, message: 'El navegador no pudo decodificar el audio de este video.' };
  }
  throwIfAborted(signal);

  report('Alineando los audios…');
  const result = await alignInWorker(songAudio, videoAudio);
  const status = result.confidence >= SYNC_OK_CONFIDENCE ? 'ok' : 'low';
  return {
    ...base,
    status,
    offset: result.offset,
    rate: result.rate,
    confidence: result.confidence,
    songId: song.id,
    songDuration: songAudio.duration,
    duration: videoAudio.duration,
    message: status === 'ok' ? '' : 'No se pudo alinear con seguridad: ajústalo a mano o usa etiquetas [offset=…].',
  };
};

// mode: 'new' (solo videos nuevos o cambiados) | 'all' (vuelve a analizar todos)
export const runVideoSync = async ({ mode = 'new', signal, onProgress = () => {}, onCatalogChanged = () => {} } = {}) => {
  throwIfAborted(signal);

  /* 1) Catálogo */
  onProgress({ phase: 'scan', message: 'Recorriendo la carpeta MusicVideos…' });
  const entries = await refreshVideoCatalog();
  clearVideoSongCache();
  onCatalogChanged();
  const index = buildVideoIndex(entries);
  const keys = new Set(index.entries.map((entry) => entry.key));

  // Se olvida lo de los archivos que ya no existen
  const metaMap = readMetaMap();
  const syncMap = readSyncMap();
  Object.keys(metaMap).filter((key) => !keys.has(key)).forEach((key) => {
    delete metaMap[key];
    deleteImage(thumbnailId(key));
  });
  Object.keys(syncMap).filter((key) => !keys.has(key)).forEach((key) => delete syncMap[key]);
  writeMetaMap(metaMap);
  writeSyncMap(syncMap);

  /* 2) Duración y miniatura */
  const toProbe = index.entries.filter((entry) => {
    const meta = metaMap[entry.key];
    return mode === 'all' || !meta || meta.mtime !== entry.mtime || meta.size !== entry.size || !getImageUrl(thumbnailId(entry.key));
  });
  let probed = 0;
  await runPool(toProbe, PROBE_CONCURRENCY, async (entry) => {
    throwIfAborted(signal);
    onProgress({ phase: 'probe', index: probed, total: toProbe.length, item: entry.fileName, message: 'Leyendo duración y miniatura…' });
    try {
      const { duration, thumbnail } = await probeVideo(entry.url);
      if (thumbnail) await saveImage(thumbnailId(entry.key), thumbnail);
      metaMap[entry.key] = { duration, size: entry.size, mtime: entry.mtime };
    } catch {
      metaMap[entry.key] = { duration: 0, size: entry.size, mtime: entry.mtime };
    }
    probed += 1;
    writeMetaMap({ ...metaMap });
    onProgress({ phase: 'probe', index: probed, total: toProbe.length, item: entry.fileName, message: 'Listo', changed: true });
  });

  /* 3) Alineación de audio */
  const pending = index.entries.filter((entry) => mode === 'all' || !syncMap[entry.key] || syncMap[entry.key].mtime !== entry.mtime);
  const summary = { total: index.entries.length, analyzed: 0, ok: 0, low: 0, failed: 0, noSong: 0, manual: 0 };

  for (let position = 0; position < pending.length; position += 1) {
    const entry = pending[position];
    throwIfAborted(signal);
    const report = (message) => onProgress({ phase: 'analyze', index: position, total: pending.length, item: entry.fileName, message });
    let record;
    try {
      // eslint-disable-next-line no-await-in-loop
      record = await analyzeEntry(index, entry, signal, report);
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      record = { analyzedAt: Date.now(), mtime: entry.mtime, size: entry.size, status: 'failed', message: error.message };
    }
    syncMap[entry.key] = record;
    if (record.duration && metaMap[entry.key]) metaMap[entry.key].duration = record.duration;
    writeSyncMap({ ...syncMap });
    writeMetaMap({ ...metaMap });

    summary.analyzed += 1;
    if (record.status === 'ok') summary.ok += 1;
    else if (record.status === 'low') summary.low += 1;
    else if (record.status === 'no-song') summary.noSong += 1;
    else if (record.status === 'manual') summary.manual += 1;
    else summary.failed += 1;
    onProgress({ phase: 'analyze', index: position + 1, total: pending.length, item: entry.fileName, message: 'Listo', changed: true });
  }

  onProgress({ phase: 'done', message: 'Sincronización terminada' });
  onCatalogChanged();
  return summary;
};

export const cancelVideoSyncWork = () => stopAlignWorker();

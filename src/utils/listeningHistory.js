import { HISTORY_KEY, readAccountJson, writeAccountJson } from './accountStorage.js';

// Historial de escucha de ESTA web, por cuenta y solo en este dispositivo. Navidrome únicamente guarda
// "cuántas veces" y "la última vez" de cada canción, así que para el Wrapped por fechas la web
// anota cada reproducción (al llegar a la mitad de la canción, igual que el contador de Navidrome).
//
// Formato compacto de cada anotación:
//   { s: id, t: título, a: artista, ai: idArtista, b: álbum, bi: idÁlbum, g: género, y: año, d: segundos, ts: fecha }

const MAX_ENTRIES = 10000; // ~1,5 MB como máximo; al pasarse se descartan las más antiguas

export const readHistory = () => {
  const stored = readAccountJson(HISTORY_KEY);
  return Array.isArray(stored) ? stored : [];
};

export const recordPlay = (track) => {
  if (!track?.id) return;
  const entry = {
    s: track.id,
    t: track.title ?? '',
    a: track.artist ?? '',
    ai: track.artistId ?? null,
    b: track.album ?? '',
    bi: track.albumId ?? null,
    g: track.genre ?? null,
    y: track.year ?? null,
    d: Math.round(track.duration ?? 0),
    ts: Date.now(),
  };
  const history = readHistory();
  history.push(entry);
  writeAccountJson(HISTORY_KEY, history.length > MAX_ENTRIES ? history.slice(-MAX_ENTRIES) : history);
};

// Convierte las anotaciones al formato común de las estadísticas (una fila por reproducción)
export const historyToPlays = (entries) =>
  entries.map((entry) => ({
    id: entry.s,
    title: entry.t,
    artist: entry.a,
    artistId: entry.ai,
    album: entry.b,
    albumId: entry.bi,
    genre: entry.g,
    year: entry.y,
    duration: entry.d,
    count: 1,
    timestamp: entry.ts,
  }));

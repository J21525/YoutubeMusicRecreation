import { ACTIVITY_KEY, HISTORY_KEY, readAccountJson, writeAccountJson } from './accountStorage.js';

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

/* ---------- Listas reproducidas ---------- */
// Navidrome no cuenta cuántas veces se reproduce una LISTA, así que la web lo anota por su cuenta.

const MAX_ACTIVITY = 500;

export const readPlaylistActivity = () => {
  const stored = readAccountJson(ACTIVITY_KEY);
  return Array.isArray(stored) ? stored : [];
};

export const recordPlaylistPlay = (playlist) => {
  if (!playlist?.id) return;
  const activity = readPlaylistActivity();
  activity.push({ id: playlist.id, name: playlist.name ?? playlist.titulo ?? '', ts: Date.now() });
  writeAccountJson(ACTIVITY_KEY, activity.slice(-MAX_ACTIVITY));
};

/* ---------- Consultas sobre el historial ---------- */

const DAY_MS = 24 * 60 * 60 * 1000;

// Anotaciones de los últimos N días
export const historySince = (days) => {
  const limit = Date.now() - days * DAY_MS;
  return readHistory().filter((entry) => entry.ts >= limit);
};

// Convierte anotaciones en canciones "tipo Subsonic" ordenadas por reproducciones (empate: la más reciente)
export const rankHistorySongs = (entries) => {
  const songs = new Map();
  entries.forEach((entry) => {
    const song = songs.get(entry.s) ?? {
      id: entry.s,
      title: entry.t,
      artist: entry.a,
      artistId: entry.ai,
      album: entry.b,
      albumId: entry.bi,
      genre: entry.g,
      year: entry.y,
      duration: entry.d,
      playCount: 0,
      lastPlayed: 0,
    };
    song.playCount += 1;
    song.lastPlayed = Math.max(song.lastPlayed, entry.ts);
    songs.set(entry.s, song);
  });
  return [...songs.values()].sort((a, b) => b.playCount - a.playCount || b.lastPlayed - a.lastPlayed);
};

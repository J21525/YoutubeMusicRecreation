import { searchSongs } from './musicService.js';
import { findVideo } from '../utils/musicVideoMatching.js';
import { readStoredSettings } from '../utils/settingsStorage.js';

// Encuentra en Navidrome la canción que corresponde a un video (por su título), y confirma que el emparejado
// devuelve ese mismo archivo. El resultado se guarda en memoria durante la sesión.
const cache = new Map();

export const resolveVideoSong = (index, entry) => {
  if (!cache.has(entry.url)) {
    const mode = readStoredSettings().videoMatching;
    const matches = (songs) => songs.find((song) => findVideo(index, song, mode)?.url === entry.url) ?? null;
    cache.set(
      entry.url,
      searchSongs(entry.title, 25)
        .then((songs) => matches(songs) ?? searchSongs(`${entry.artist} ${entry.title}`, 25).then(matches))
        .catch(() => null),
    );
  }
  return cache.get(entry.url);
};

export const clearVideoSongCache = () => cache.clear();

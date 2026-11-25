import { getRandomSongs, getSimilarSongs, getSongsByGenre } from './musicService.js';
import { shuffleArray } from '../utils/shuffle.js';

const QUEUE_SIZE = 30;

const uniqueById = (songs) => {
  const seen = new Set();
  return songs.filter((song) => !seen.has(song.id) && seen.add(song.id));
};

// Cola sugerida a partir de la canción que suena: primero las "parecidas" que reporta el servidor,
// luego canciones del mismo género y, para completar, algunas al azar.
// track: { id, genre }
export const loadSuggestedQueue = async ({ id, genre }) => {
  const [similar, sameGenre, random] = await Promise.all([
    getSimilarSongs(id, QUEUE_SIZE).catch(() => []),
    genre ? getSongsByGenre(genre, 100).catch(() => []) : [],
    getRandomSongs(QUEUE_SIZE).catch(() => []),
  ]);

  return uniqueById([...similar, ...shuffleArray(sameGenre), ...shuffleArray(random)])
    .filter((song) => song.id !== id)
    .slice(0, QUEUE_SIZE);
};

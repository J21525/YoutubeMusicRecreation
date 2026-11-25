// Datos compartidos por varias secciones del inicio. Pasan por la caché de react-query,
// así que pedirlos desde 10 secciones distintas hace una sola petición al servidor.
import { queryClient } from './queryClient.js';
import { shuffleArray } from '../utils/shuffle.js';
import {
  getAlbumList,
  getGenres,
  getStarredSongs,
  getTopSongs,
} from './musicService.js';

const cached = (key, fetchData) => queryClient.fetchQuery({ queryKey: ['library', key], queryFn: fetchData });

// Valores "aleatorios" del feed que varias secciones comparten (por ejemplo el orden en que se
// eligen los álbumes de "Dado que escuchaste"). Se guardan en caché para que dos secciones no
// repitan el mismo elemento, y se vuelven a sortear cuando el usuario pulsa Recargar.
// En modo sin caché se conservan 30 s para que las secciones que cargan juntas sigan coordinadas.
const cachedFeed = (key, fetchData) => {
  const defaultStaleTime = queryClient.getDefaultOptions().queries?.staleTime ?? 0;
  return queryClient.fetchQuery({
    queryKey: ['feed', key],
    queryFn: fetchData,
    staleTime: Math.max(typeof defaultStaleTime === 'number' ? defaultStaleTime : 0, 30_000),
  });
};

export const loadTopSongs = () => cached('top-songs', () => getTopSongs(100).catch(() => []));
export const loadStarredSongs = () => cached('starred-songs', getStarredSongs);
export const loadGenres = () => cached('genres', getGenres);

// "recent" necesita historial de reproducción; si todavía no hay, usamos los más nuevos
export const loadRecentAlbums = () =>
  cached('recent-albums', async () => {
    const recent = await getAlbumList('recent', 24);
    return recent.length > 0 ? recent : getAlbumList('newest', 24);
  });

// Los álbumes escuchados recientemente en un orden al azar, distinto en cada recarga
export const loadShuffledRecentAlbums = () =>
  cachedFeed('shuffled-recent-albums', async () => shuffleArray(await loadRecentAlbums()));

export const loadShuffledGenreNames = (rankedNames) =>
  cachedFeed('shuffled-genres', async () => {
    // Los géneros más escuchados siguen teniendo prioridad, pero su orden cambia en cada recarga
    const head = shuffleArray(rankedNames.slice(0, 8));
    return [...head, ...shuffleArray(rankedNames.slice(8))];
  });

export const loadShuffledDecades = (decades) =>
  cachedFeed('shuffled-decades', async () => shuffleArray(decades));

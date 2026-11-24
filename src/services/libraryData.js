// Datos compartidos por varias secciones del inicio. Pasan por la caché de react-query,
// así que pedirlos desde 10 secciones distintas hace una sola petición al servidor.
import { queryClient } from './queryClient.js';
import {
  getAlbumList,
  getGenres,
  getStarredSongs,
  getTopSongs,
} from './musicService.js';

const cached = (key, fetchData) => queryClient.fetchQuery({ queryKey: ['library', key], queryFn: fetchData });

export const loadTopSongs = () => cached('top-songs', () => getTopSongs(100).catch(() => []));
export const loadStarredSongs = () => cached('starred-songs', getStarredSongs);
export const loadGenres = () => cached('genres', getGenres);

// "recent" necesita historial de reproducción; si todavía no hay, usamos los más nuevos
export const loadRecentAlbums = () =>
  cached('recent-albums', async () => {
    const recent = await getAlbumList('recent', 12);
    return recent.length > 0 ? recent : getAlbumList('newest', 12);
  });

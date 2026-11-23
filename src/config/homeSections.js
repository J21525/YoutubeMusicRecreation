import { getAlbumList, getPlaylists, getTopSongs } from '../services/musicService';
import { mapAlbumToCard, mapPlaylistToCard, mapSongToCard } from '../utils/mappers';

const SECTION_SIZE = 20; // cuántos elementos trae cada sección

export const HOME_SECTIONS = [
  {
    id: 'newest',
    title: 'Lanzamientos recientes',
    fetchData: () => getAlbumList('newest', SECTION_SIZE),
    mapper: mapAlbumToCard,
    requiresLogin: false,
  },
  {
    id: 'top',
    title: 'Top',
    fetchData: () => getTopSongs(SECTION_SIZE),
    mapper: mapSongToCard,
    requiresLogin: true,
  },
  {
    id: 'frequent',
    title: 'Más reproducidos',
    fetchData: () => getAlbumList('frequent', SECTION_SIZE),
    mapper: mapAlbumToCard,
    requiresLogin: true,
  },
  {
    id: 'random',
    title: 'Explorar',
    fetchData: () => getAlbumList('random', SECTION_SIZE),
    mapper: mapAlbumToCard,
    requiresLogin: false,
  },
  {
    id: 'recent',
    title: 'Recientes',
    fetchData: () => getAlbumList('recent', SECTION_SIZE),
    mapper: mapAlbumToCard,
    requiresLogin: true,
  },
  {
    id: 'playlists',
    title: 'Listas de reproducción',
    fetchData: getPlaylists,
    mapper: mapPlaylistToCard,
    requiresLogin: true,
  },
];

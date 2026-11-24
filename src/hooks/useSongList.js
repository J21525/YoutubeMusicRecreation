import { usePlayer } from './usePlayer.js';
import { useFavorites } from './useFavorites.js';
import { mapSongToTrack } from '../utils/mappers.js';

// Todo lo que necesita una página para mostrar listas de canciones con reproducción y favoritos.
export const useSongList = () => {
  const { playQueue, currentTrack } = usePlayer();
  const { isFavorite, toggleFavorite } = useFavorites();

  const toTracks = (songs) => songs.map(mapSongToTrack);

  // Props listas para pasarle a <TrackList {...listPropsFor(songs)} />
  const listPropsFor = (songs) => ({
    currentTrackId: currentTrack?.id,
    isFavorite,
    onToggleFavorite: toggleFavorite,
    // orderedSongs: las canciones tal como las ve el usuario (filtradas y ordenadas)
    onPlaySong: (index, orderedSongs) => playQueue(toTracks(orderedSongs ?? songs), index),
  });

  const playAll = (songs) => playQueue(toTracks(songs));

  return { toTracks, listPropsFor, playAll };
};

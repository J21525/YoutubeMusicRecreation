import { useState } from 'react';
import { PlayerContext } from './PlayerContext.js';
import { getAlbumTracks, getPlaylistTracks } from '../services/musicService';
import { mapSongToTrack } from '../utils/mappers';

function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const playQueue = (tracks, startIndex = 0) => {
    if (tracks.length === 0) return;
    setQueue(tracks);
    setCurrentIndex(Math.max(startIndex, 0));
  };

  // Se llama al hacer clic en la portada de una tarjeta
  const playItem = async (item, siblings = []) => {
    try {
      if (item.kind === 'song') {
        const tracks = siblings.filter((s) => s.kind === 'song').map((s) => s.track);
        playQueue(tracks, tracks.findIndex((t) => t.id === item.track.id));
        return;
      }
      const songs =
        item.kind === 'playlist'
          ? await getPlaylistTracks(item.id)
          : await getAlbumTracks(item.id);
      playQueue(songs.map(mapSongToTrack));
    } catch (error) {
      console.error('Could not play item', error);
    }
  };

  const playAt = (index) => {
    if (index >= 0 && index < queue.length) setCurrentIndex(index);
  };
  const playNext = () => setCurrentIndex((index) => Math.min(index + 1, queue.length - 1));
  const playPrevious = () => setCurrentIndex((index) => Math.max(index - 1, 0));

  const value = {
    queue,
    currentIndex,
    currentTrack: queue[currentIndex] ?? null,
    playQueue,
    playItem,
    playAt,
    playNext,
    playPrevious,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export default PlayerProvider;
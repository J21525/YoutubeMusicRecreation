import { useState } from 'react';
import { PlayerContext } from './PlayerContext.js';
import { getAlbumTracks, getPlaylistTracks } from '../services/musicService';
import { mapSongToTrack } from '../utils/mappers';
import { shuffleArray } from '../utils/shuffle';
import { recordPlaylistPlay } from '../utils/listeningHistory.js';

const REPEAT_MODES = ['off', 'all', 'one'];

const removeFirstById = (list, id) => {
  const index = list.findIndex((track) => track.id === id);
  return index === -1 ? list : list.filter((_, i) => i !== index);
};

function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);
  const [originalQueue, setOriginalQueue] = useState(null); // orden original mientras está en aleatorio
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'

  const currentTrack = queue[currentIndex] ?? null;

  /* ----- Reproducir ----- */

  const playQueue = (tracks, startIndex = 0) => {
    if (tracks.length === 0) return;
    setQueue(tracks);
    setOriginalQueue(null);
    setIsShuffled(false);
    setCurrentIndex(Math.max(startIndex, 0));
  };

  const playShuffled = (tracks) => {
    if (tracks.length === 0) return;
    setOriginalQueue(tracks);
    setQueue(shuffleArray(tracks));
    setIsShuffled(true);
    setCurrentIndex(0);
  };

  // Se llama al hacer clic en la portada de una tarjeta
  const playItem = async (item, siblings = []) => {
    try {
      if (item.kind === 'song') {
        const tracks = siblings.filter((s) => s.kind === 'song').map((s) => s.track);
        playQueue(tracks, tracks.findIndex((t) => t.id === item.track.id));
        return;
      }
      if (item.kind === 'playlist') recordPlaylistPlay({ id: item.id, name: item.titulo });
      const songs =
        item.kind === 'playlist'
          ? await getPlaylistTracks(item.id)
          : await getAlbumTracks(item.id);
      playQueue(songs.map(mapSongToTrack));
    } catch (error) {
      console.error('Could not play item', error);
    }
  };

  /* ----- Cola ----- */

  // "Siguiente": inserta justo después de la canción actual
  const enqueueNext = (tracks) => {
    if (tracks.length === 0) return;
    if (queue.length === 0) {
      playQueue(tracks);
      return;
    }
    setQueue((current) => [
      ...current.slice(0, currentIndex + 1),
      ...tracks,
      ...current.slice(currentIndex + 1),
    ]);
    setOriginalQueue((original) => (original ? [...original, ...tracks] : original));
  };

  // "Al final": agrega al final de la cola
  const enqueueLast = (tracks) => {
    if (tracks.length === 0) return;
    if (queue.length === 0) {
      playQueue(tracks);
      return;
    }
    setQueue((current) => [...current, ...tracks]);
    setOriginalQueue((original) => (original ? [...original, ...tracks] : original));
  };

  // Cola automática: agrega canciones al final y avanza a la primera de ellas
  const appendAndAdvance = (tracks) => {
    if (tracks.length === 0) return;
    setQueue((current) => [...current, ...tracks]);
    setOriginalQueue((original) => (original ? [...original, ...tracks] : original));
    setCurrentIndex((index) => index + 1);
  };

  const removeFromQueue = (index) => {
    if (index < 0 || index >= queue.length) return;
    const removed = queue[index];
    const newQueue = queue.filter((_, i) => i !== index);

    setOriginalQueue((original) => (original ? removeFirstById(original, removed.id) : original));
    setQueue(newQueue);

    if (newQueue.length === 0) {
      setCurrentIndex(0);
    } else if (index < currentIndex) {
      setCurrentIndex(currentIndex - 1);
    } else if (index === currentIndex) {
      setCurrentIndex(Math.min(currentIndex, newQueue.length - 1));
    }
  };

  // Deja solamente la canción que está sonando
  const clearQueue = () => {
    setQueue(currentTrack ? [currentTrack] : []);
    setCurrentIndex(0);
    setOriginalQueue(null);
    setIsShuffled(false);
  };

  const playAt = (index) => {
    if (index >= 0 && index < queue.length) setCurrentIndex(index);
  };

  /* ----- Navegación ----- */

  const playNext = () =>
    setCurrentIndex((index) => {
      if (index < queue.length - 1) return index + 1;
      return repeatMode === 'all' ? 0 : index;
    });

  const playPrevious = () => setCurrentIndex((index) => Math.max(index - 1, 0));

  /* ----- Aleatorio y repetición ----- */

  const toggleShuffle = () => {
    if (queue.length === 0) {
      setIsShuffled((value) => !value);
      return;
    }
    if (!isShuffled) {
      // La canción actual queda primero y el resto se mezcla
      const rest = shuffleArray(queue.filter((_, i) => i !== currentIndex));
      setOriginalQueue(queue);
      setQueue([currentTrack, ...rest]);
      setCurrentIndex(0);
      setIsShuffled(true);
    } else {
      // Volvemos al orden original, manteniendo la canción actual
      const restored = originalQueue ?? queue;
      const restoredIndex = restored.findIndex((track) => track.id === currentTrack?.id);
      setQueue(restored);
      setCurrentIndex(Math.max(restoredIndex, 0));
      setOriginalQueue(null);
      setIsShuffled(false);
    }
  };

  const cycleRepeatMode = () =>
    setRepeatMode((mode) => REPEAT_MODES[(REPEAT_MODES.indexOf(mode) + 1) % REPEAT_MODES.length]);

  const value = {
    queue,
    currentIndex,
    currentTrack,
    isShuffled,
    repeatMode,
    playQueue,
    playShuffled,
    playItem,
    playAt,
    playNext,
    playPrevious,
    enqueueNext,
    enqueueLast,
    appendAndAdvance,
    removeFromQueue,
    clearQueue,
    toggleShuffle,
    cycleRepeatMode,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export default PlayerProvider;

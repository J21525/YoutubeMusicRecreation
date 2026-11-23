import { useState } from 'react';
import { starSong, unstarSong } from '../services/musicService';

// Maneja el corazón de las canciones. Guarda los cambios hechos en pantalla
// y, si el servidor falla, los revierte.
export const useFavorites = () => {
  const [overrides, setOverrides] = useState({});

  const isFavorite = (song) => overrides[song.id] ?? Boolean(song.starred);

  const toggleFavorite = async (song) => {
    const nextValue = !isFavorite(song);
    setOverrides((previous) => ({ ...previous, [song.id]: nextValue }));
    try {
      if (nextValue) await starSong(song.id);
      else await unstarSong(song.id);
    } catch (error) {
      console.error('Could not update favorite', error);
      setOverrides((previous) => ({ ...previous, [song.id]: !nextValue }));
    }
  };

  return { isFavorite, toggleFavorite };
};

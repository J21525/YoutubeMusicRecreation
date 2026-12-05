import { useContext } from 'react';
import { VideoLibraryContext } from '../context/VideoLibraryContext.js';

export const useVideoLibrary = () => useContext(VideoLibraryContext);

// Video de una canción (o null). Acepta canciones de Navidrome o pistas del reproductor.
export const useVideoFor = (track) => useContext(VideoLibraryContext).findVideoFor(track);

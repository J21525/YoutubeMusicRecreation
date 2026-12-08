import { useState } from 'react';
import { VideoLibraryContext } from './VideoLibraryContext.js';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSettings } from '../hooks/useSettings.js';
import { getVideoIndex } from '../services/musicVideoService.js';
import { findVideo } from '../utils/musicVideoMatching.js';

// Una sola consulta del catálogo de videos para toda la app: las filas, tarjetas y la pantalla de reproducción
// preguntan aquí si una canción tiene video (búsqueda en memoria, sin peticiones).
// refreshIndex() se llama cuando termina "Sincronizar videos" para que todos vean el catálogo nuevo.
function VideoLibraryProvider({ children }) {
  const [version, setVersion] = useState(0);
  const { data: index } = useRemoteData(getVideoIndex, version);
  const { settings } = useSettings();

  const value = {
    index,
    refreshIndex: () => setVersion((current) => current + 1),
    findVideoFor: (track) => (index && track ? findVideo(index, track, settings.videoMatching) : null),
  };

  return <VideoLibraryContext.Provider value={value}>{children}</VideoLibraryContext.Provider>;
}

export default VideoLibraryProvider;

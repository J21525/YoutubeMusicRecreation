import { VideoLibraryContext } from './VideoLibraryContext.js';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSettings } from '../hooks/useSettings.js';
import { getVideoIndex } from '../services/musicVideoService.js';
import { findVideo } from '../utils/musicVideoMatching.js';

// Una sola consulta del catálogo de videos para toda la app: las filas, tarjetas y la pantalla de reproducción
// preguntan aquí si una canción tiene video (búsqueda en memoria, sin peticiones).
function VideoLibraryProvider({ children }) {
  const { data: index } = useRemoteData(getVideoIndex, null);
  const { settings } = useSettings();

  const value = {
    index,
    findVideoFor: (track) => (index && track ? findVideo(index, track, settings.videoMatching) : null),
  };

  return <VideoLibraryContext.Provider value={value}>{children}</VideoLibraryContext.Provider>;
}

export default VideoLibraryProvider;

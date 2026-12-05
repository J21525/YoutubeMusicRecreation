import { useState } from 'react';
import { UiContext } from './UiContext.js';

// Estado de la interfaz que comparten varias zonas: panel lateral, pantalla de reproducción y configuración
function UiProvider({ children }) {
  const [sidePanel, setSidePanel] = useState(null); // null | 'lyrics' | 'queue'
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // ¿Se estaba viendo el video al minimizar la pantalla de reproducción? (decide si aparece el mini video)
  const [isWatchingVideo, setWatchingVideo] = useState(false);

  const value = {
    sidePanel,
    toggleSidePanel: (name) => setSidePanel((current) => (current === name ? null : name)),
    closeSidePanel: () => setSidePanel(null),
    isNowPlayingOpen,
    openNowPlaying: () => setIsNowPlayingOpen(true),
    closeNowPlaying: () => setIsNowPlayingOpen(false),
    isWatchingVideo,
    setWatchingVideo,
    isSettingsOpen,
    openSettings: () => setIsSettingsOpen(true),
    closeSettings: () => setIsSettingsOpen(false),
  };

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export default UiProvider;

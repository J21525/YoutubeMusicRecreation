import { useState } from 'react';
import { UiContext } from './UiContext.js';

// Estado de la interfaz que comparten varias zonas: panel lateral, pantalla de reproducción y configuración
function UiProvider({ children }) {
  const [sidePanel, setSidePanel] = useState(null); // null | 'lyrics' | 'queue'
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const value = {
    sidePanel,
    toggleSidePanel: (name) => setSidePanel((current) => (current === name ? null : name)),
    closeSidePanel: () => setSidePanel(null),
    isNowPlayingOpen,
    openNowPlaying: () => setIsNowPlayingOpen(true),
    closeNowPlaying: () => setIsNowPlayingOpen(false),
    isSettingsOpen,
    openSettings: () => setIsSettingsOpen(true),
    closeSettings: () => setIsSettingsOpen(false),
  };

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export default UiProvider;

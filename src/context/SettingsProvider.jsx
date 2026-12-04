import { useEffect, useState } from 'react';
import { SettingsContext } from './SettingsContext.js';
import { DEFAULT_SETTINGS } from '../config/settingsOptions.js';
import { DEFAULT_NOW_PLAYING } from '../config/nowPlayingOptions.js';
import {
  applySettingsToDocument,
  readStoredSettings,
  saveSettings,
} from '../utils/settingsStorage.js';

// Guarda la configuración del usuario, la aplica a la página (temas, tamaños) y la recuerda
function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(readStoredSettings);

  useEffect(() => {
    applySettingsToDocument(settings);
    saveSettings(settings);
  }, [settings]);

  const updateSetting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const resetSettings = () => setSettings({ ...DEFAULT_SETTINGS });

  // Ajustes de la pantalla de reproducción (están agrupados en settings.nowPlaying)
  const updateNowPlaying = (key, value) =>
    setSettings((current) => ({ ...current, nowPlaying: { ...current.nowPlaying, [key]: value } }));
  const updateNowPlayingElement = (id, visible) =>
    setSettings((current) => ({
      ...current,
      nowPlaying: {
        ...current.nowPlaying,
        elements: { ...current.nowPlaying.elements, [id]: visible },
      },
    }));
  // Transcodificación (settings.transcoding): opciones generales y un interruptor por tipo de archivo
  const updateTranscoding = (key, value) =>
    setSettings((current) => ({ ...current, transcoding: { ...current.transcoding, [key]: value } }));
  const updateTranscodingType = (typeId, enabled) =>
    setSettings((current) => ({
      ...current,
      transcoding: { ...current.transcoding, types: { ...current.transcoding.types, [typeId]: enabled } },
    }));
  const resetNowPlaying = () =>
    setSettings((current) => ({ ...current, nowPlaying: DEFAULT_NOW_PLAYING }));

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSetting,
        resetSettings,
        updateNowPlaying,
        updateNowPlayingElement,
        resetNowPlaying,
        updateTranscoding,
        updateTranscodingType,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export default SettingsProvider;

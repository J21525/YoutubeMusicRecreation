import { useEffect, useState } from 'react';
import { SettingsContext } from './SettingsContext.js';
import { DEFAULT_SETTINGS } from '../config/settingsOptions.js';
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

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export default SettingsProvider;

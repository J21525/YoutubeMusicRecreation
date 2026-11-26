import { useEffect } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoToggle from '../Atoms/generalToggle.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import SettingRow from '../Molecules/SettingRow.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import ThemeOption from '../Molecules/ThemeOption.jsx';
import {
  CARD_SIZE_OPTIONS,
  DENSITY_OPTIONS,
  TEXT_SIZE_OPTIONS,
  THEME_OPTIONS,
} from '../../config/settingsOptions.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useUi } from '../../hooks/useUi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useReloadData } from '../../hooks/useReloadData.js';
import '../Organisms/SettingsDialog.css';

// Ventana de configuración: apariencia (paletas predefinidas, tamaños), datos y reproducción.
// Todo se aplica al instante y se recuerda en este navegador.
function SettingsDialog() {
  const { isSettingsOpen, closeSettings } = useUi();
  const { settings, updateSetting, resetSettings } = useSettings();
  const { clearStoredData } = useReloadData();
  const { activeProfile, isGuest, signOut } = useAuth();

  useEffect(() => {
    if (!isSettingsOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeSettings();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, closeSettings]);

  if (!isSettingsOpen) return null;

  return (
    <div className="dialog-backdrop" onClick={closeSettings}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <h2 id="settings-title" className="titulo-seccion">
            Configuración
          </h2>
          <AtomoIconButton icono="close" etiqueta="Cerrar configuración" onClick={closeSettings} />
        </div>

        <div className="dialog-body">
          <section className="dialog-section">
            <AtomoTexto texto="Cuenta" tipo="cancion" />

            <SettingRow
              title={activeProfile?.displayName ?? 'Cuenta'}
              description={
                isGuest
                  ? 'Sesión de invitado. La configuración se guarda para la cuenta de invitado en este dispositivo.'
                  : `Sesión de @${activeProfile?.username}. Esta configuración pertenece solo a tu cuenta en este dispositivo.`
              }
            >
              <AtomoBoton texto="Cerrar sesión" tipo="secundario" icono="logout" onClick={signOut} />
            </SettingRow>
          </section>

          <section className="dialog-section">
            <AtomoTexto texto="Apariencia" tipo="cancion" />

            <div className="dialog-themes" role="radiogroup" aria-label="Paleta de colores">
              {THEME_OPTIONS.map((theme) => (
                <ThemeOption
                  key={theme.value}
                  label={theme.label}
                  colors={theme.colors}
                  isSelected={settings.theme === theme.value}
                  onSelect={() => updateSetting('theme', theme.value)}
                />
              ))}
            </div>

            <SettingRow title="Tamaño del texto" description="Afecta a toda la página.">
              <SegmentedControl
                etiqueta="Tamaño del texto"
                options={TEXT_SIZE_OPTIONS}
                value={settings.textSize}
                onChange={(value) => updateSetting('textSize', value)}
              />
            </SettingRow>

            <SettingRow title="Tamaño de las listas" description="Alto de las filas y de sus portadas.">
              <SegmentedControl
                etiqueta="Tamaño de las listas"
                options={DENSITY_OPTIONS}
                value={settings.density}
                onChange={(value) => updateSetting('density', value)}
              />
            </SettingRow>

            <SettingRow title="Tamaño de las tarjetas" description="Álbumes, artistas y carruseles.">
              <SegmentedControl
                etiqueta="Tamaño de las tarjetas"
                options={CARD_SIZE_OPTIONS}
                value={settings.cardSize}
                onChange={(value) => updateSetting('cardSize', value)}
              />
            </SettingRow>
          </section>

          <section className="dialog-section">
            <AtomoTexto texto="Datos" tipo="cancion" />

            <SettingRow
              title="Usar datos precargados"
              description="Reutiliza lo ya descargado y solo se actualiza con el botón «Recargar» o al refrescar la página. Si lo desactivas, cada pantalla vuelve a pedir sus datos."
            >
              <AtomoToggle
                etiqueta="Usar datos precargados"
                checked={settings.useCache}
                onChange={(value) => updateSetting('useCache', value)}
              />
            </SettingRow>

            <SettingRow title="Datos guardados" description="Descarta lo almacenado y vuelve a pedir lo que estás viendo.">
              <AtomoBoton texto="Borrar y recargar" tipo="secundario" icono="refresh" onClick={clearStoredData} />
            </SettingRow>
          </section>

          <section className="dialog-section">
            <AtomoTexto texto="Reproducción" tipo="cancion" />

            <SettingRow
              title="Cola automática"
              description="Cuando termina la cola, sigue con canciones al azar de tu biblioteca."
            >
              <AtomoToggle
                etiqueta="Cola automática"
                checked={settings.autoQueue}
                onChange={(value) => updateSetting('autoQueue', value)}
              />
            </SettingRow>
          </section>
        </div>

        <div className="dialog-footer">
          <AtomoBoton texto="Restablecer" tipo="secundario" onClick={resetSettings} />
          <AtomoBoton texto="Listo" tipo="primario" onClick={closeSettings} />
        </div>
      </div>
    </div>
  );
}

export default SettingsDialog;

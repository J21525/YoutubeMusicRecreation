import { useEffect, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoToggle from '../Atoms/generalToggle.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import SettingRow from '../Molecules/SettingRow.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import ThemeOption from '../Molecules/ThemeOption.jsx';
import ColorPicker from '../Molecules/ColorPicker.jsx';
import ChoiceSelect from '../Molecules/ChoiceSelect.jsx';
import WallpaperPicker from '../Molecules/WallpaperPicker.jsx';
import ProfileInfoEditor from './ProfileInfoEditor.jsx';
import {
  ACCENT_PRESETS,
  BACKGROUND_PRESETS,
  CARD_SIZE_OPTIONS,
  COVER_SHAPE_OPTIONS,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  LIST_STYLE_OPTIONS,
  MOTION_OPTIONS,
  PLAYER_STYLE_OPTIONS,
  RADIUS_OPTIONS,
  TEXT_SIZE_OPTIONS,
  THEME_OPTIONS,
} from '../../config/settingsOptions.js';
import { VIDEO_LOAD_OPTIONS, VIDEO_QUALITY_OPTIONS, VIDEO_SIZE_OPTIONS } from '../../config/musicVideos.js';
import { SHORTCUTS, bindingLabel } from '../../config/shortcuts.js';
import { TRANSCODE_BITRATES, TRANSCODE_FILE_TYPES, TRANSCODE_FORMATS } from '../../config/transcodingOptions.js';
import { isAppDbPersistent } from '../../services/appDb.js';
import { hasVault } from '../../utils/vault.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useUi } from '../../hooks/useUi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useReloadData } from '../../hooks/useReloadData.js';
import '../Organisms/SettingsDialog.css';

const TABS = [
  { value: 'account', label: 'Cuenta' },
  { value: 'appearance', label: 'Apariencia' },
  { value: 'text', label: 'Textos' },
  { value: 'styles', label: 'Estilos' },
  { value: 'playback', label: 'Reproducción' },
  { value: 'video', label: 'Video' },
  { value: 'data', label: 'Datos' },
];

// Ventana de configuración con pestañas. Todo se aplica al instante y se guarda en la base de datos
// interna, POR CUENTA, en este dispositivo.
function SettingsDialog() {
  const { isSettingsOpen, closeSettings } = useUi();
  const { settings, updateSetting, resetSettings, updateTranscoding, updateTranscodingType } = useSettings();
  const [tab, setTab] = useState('account');
  const { clearStoredData } = useReloadData();
  const { activeProfile, isGuest, signOut, removeVault } = useAuth();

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

        <div className="dialog-tabs">
          <SegmentedControl etiqueta="Secciones de la configuración" options={TABS} value={tab} onChange={setTab} />
        </div>

        <div className="dialog-body">
          {tab === 'account' && (
            <section className="dialog-section">
              <AtomoTexto texto="Cuenta" tipo="cancion" />
              <SettingRow
                title={activeProfile?.displayName ?? 'Cuenta'}
                description={
                  isGuest
                    ? 'Sesión de invitado. Sus credenciales son fijas y la configuración se guarda para la cuenta de invitado en este dispositivo.'
                    : `Sesión de @${activeProfile?.username}. Esta configuración pertenece solo a tu cuenta en este dispositivo.`
                }
              >
                <AtomoBoton texto="Cerrar sesión" tipo="secundario" icono="logout" onClick={signOut} />
              </SettingRow>

              {!isGuest && hasVault(activeProfile.accountId) && (
                <SettingRow title="Clave de acceso rápido" description="Tu contraseña está guardada cifrada en este dispositivo.">
                  <AtomoBoton texto="Quitar" tipo="secundario" icono="lock" onClick={() => removeVault(activeProfile.accountId)} />
                </SettingRow>
              )}

              {!isGuest && (
                <>
                  <AtomoTexto texto="Información del perfil" tipo="cancion" />
                  <ProfileInfoEditor key={activeProfile.accountId} />
                </>
              )}

              <AtomoTexto
                texto={
                  isAppDbPersistent()
                    ? 'Tus datos (perfil, configuración, historial e imágenes) se guardan en la base de datos interna del navegador.'
                    : 'Este navegador no permite la base de datos interna: la configuración se guarda en modo básico y las imágenes propias duran solo esta sesión.'
                }
              />
            </section>
          )}

          {tab === 'appearance' && (
            <section className="dialog-section">
              <AtomoTexto texto="Colores" tipo="cancion" />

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

              <SettingRow title="Color de acento" description="Botones, barras de progreso y detalles.">
                <ColorPicker value={settings.accent} presets={ACCENT_PRESETS} onChange={(value) => updateSetting('accent', value)} />
              </SettingRow>

              <SettingRow title="Color de fondo" description="Los fondos claros cambian el texto a oscuro automáticamente.">
                <ColorPicker value={settings.bgColor} presets={BACKGROUND_PRESETS} onChange={(value) => updateSetting('bgColor', value)} />
              </SettingRow>

              <AtomoTexto texto="Fondo de pantalla" tipo="cancion" />
              <WallpaperPicker
                accountId={activeProfile.accountId}
                value={settings.wallpaper}
                onChange={(value) => {
                  updateSetting('wallpaper', value);
                  updateSetting('wallpaperRev', settings.wallpaperRev + 1);
                }}
              />

              <AtomoTexto texto="Tamaños" tipo="cancion" />
              <SettingRow title="Tamaño del texto" description="Afecta a toda la página.">
                <SegmentedControl etiqueta="Tamaño del texto" options={TEXT_SIZE_OPTIONS} value={settings.textSize} onChange={(value) => updateSetting('textSize', value)} />
              </SettingRow>
              <SettingRow title="Tamaño de las listas" description="Alto de las filas y de sus portadas.">
                <SegmentedControl etiqueta="Tamaño de las listas" options={DENSITY_OPTIONS} value={settings.density} onChange={(value) => updateSetting('density', value)} />
              </SettingRow>
              <SettingRow title="Tamaño de las tarjetas" description="Álbumes, artistas y carruseles.">
                <SegmentedControl etiqueta="Tamaño de las tarjetas" options={CARD_SIZE_OPTIONS} value={settings.cardSize} onChange={(value) => updateSetting('cardSize', value)} />
              </SettingRow>
            </section>
          )}

          {tab === 'text' && (
            <section className="dialog-section">
              <AtomoTexto texto="Tipografías por zona" tipo="cancion" />
              <SettingRow title="Texto general" description="Menús, listas y la mayor parte de la página.">
                <ChoiceSelect etiqueta="Tipografía general" options={FONT_OPTIONS} value={settings.fontBody} onChange={(value) => updateSetting('fontBody', value)} />
              </SettingRow>
              <SettingRow title="Títulos" description="Encabezados de sección y título de la reproducción grande.">
                <ChoiceSelect etiqueta="Tipografía de títulos" options={FONT_OPTIONS} value={settings.fontHeading} onChange={(value) => updateSetting('fontHeading', value)} />
              </SettingRow>
              <SettingRow title="Barra de reproducción" description="Nombre de la canción y controles.">
                <ChoiceSelect etiqueta="Tipografía de la barra" options={FONT_OPTIONS} value={settings.fontPlayer} onChange={(value) => updateSetting('fontPlayer', value)} />
              </SettingRow>
              <SettingRow title="Letras" description="Las letras sincronizadas de las canciones.">
                <ChoiceSelect etiqueta="Tipografía de las letras" options={FONT_OPTIONS} value={settings.fontLyrics} onChange={(value) => updateSetting('fontLyrics', value)} />
              </SettingRow>
            </section>
          )}

          {tab === 'styles' && (
            <section className="dialog-section">
              <AtomoTexto texto="Estilos" tipo="cancion" />
              <SettingRow title="Barra de reproducción" description="Forma y aspecto de la barra inferior.">
                <ChoiceSelect etiqueta="Estilo de la barra" options={PLAYER_STYLE_OPTIONS} value={settings.playerStyle} onChange={(value) => updateSetting('playerStyle', value)} />
              </SettingRow>
              <SettingRow title="Listas de canciones" description="Cómo se dibujan las filas.">
                <ChoiceSelect etiqueta="Estilo de las listas" options={LIST_STYLE_OPTIONS} value={settings.listStyle} onChange={(value) => updateSetting('listStyle', value)} />
              </SettingRow>
              <SettingRow title="Forma de las portadas" description="Canciones, cola y tarjetas de álbum.">
                <SegmentedControl etiqueta="Forma de las portadas" options={COVER_SHAPE_OPTIONS} value={settings.coverShape} onChange={(value) => updateSetting('coverShape', value)} />
              </SettingRow>
              <SettingRow title="Esquinas de paneles" description="Ventanas, tarjetas y paneles.">
                <SegmentedControl etiqueta="Esquinas" options={RADIUS_OPTIONS} value={settings.radius} onChange={(value) => updateSetting('radius', value)} />
              </SettingRow>
              <SettingRow title="Animaciones" description="Reducirlas ayuda en equipos lentos o si te marean.">
                <SegmentedControl etiqueta="Animaciones" options={MOTION_OPTIONS} value={settings.motion} onChange={(value) => updateSetting('motion', value)} />
              </SettingRow>
            </section>
          )}

          {tab === 'playback' && (
            <>
              <section className="dialog-section">
                <AtomoTexto texto="Reproducción" tipo="cancion" />
                <SettingRow title="Cola automática" description="Cuando termina la cola, sigue con canciones al azar de tu biblioteca.">
                  <AtomoToggle etiqueta="Cola automática" checked={settings.autoQueue} onChange={(value) => updateSetting('autoQueue', value)} />
                </SettingRow>
              </section>

              <section className="dialog-section">
                <AtomoTexto texto="Atajos de teclado" tipo="cancion" />
                <AtomoTexto texto="Funcionan en toda la app (menos mientras escribes en un campo). Pasa el mouse sobre un botón para ver su atajo." />
                <ul className="shortcut-list">
                  {Object.values(SHORTCUTS).map((shortcut) => (
                    <li key={shortcut.name}>
                      <span>{shortcut.name}</span>
                      <kbd>{shortcut.bindings.map(bindingLabel).join(' · ')}</kbd>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="dialog-section">
                <AtomoTexto texto="Transcodificación" tipo="cancion" />
                <SettingRow
                  title="Transcodificar el audio"
                  description="El servidor convierte la música a un formato más ligero antes de enviarla: menos datos, a cambio de algo de calidad. Se aplica a la siguiente canción."
                >
                  <AtomoToggle etiqueta="Transcodificar el audio" checked={settings.transcoding.enabled} onChange={(value) => updateTranscoding('enabled', value)} />
                </SettingRow>

                {settings.transcoding.enabled && (
                  <>
                    <SettingRow title="Formato de salida" description="Opus ofrece mejor calidad con menos datos, pero no todos los navegadores lo reproducen.">
                      <SegmentedControl etiqueta="Formato de salida" options={TRANSCODE_FORMATS} value={settings.transcoding.format} onChange={(value) => updateTranscoding('format', value)} />
                    </SettingRow>
                    <SettingRow title="Calidad máxima" description="Mayor velocidad de bits = más calidad y más datos.">
                      <ChoiceSelect
                        etiqueta="Calidad máxima"
                        options={TRANSCODE_BITRATES}
                        value={settings.transcoding.maxBitRate}
                        onChange={(value) => updateTranscoding('maxBitRate', Number(value))}
                      />
                    </SettingRow>

                    <AtomoTexto texto="Aplicar solo a estos tipos de archivo (los demás se envían originales)" />
                    {TRANSCODE_FILE_TYPES.map((type) => (
                      <SettingRow key={type.id} title={type.label} description={type.note}>
                        <AtomoToggle
                          etiqueta={`Transcodificar ${type.label}`}
                          checked={Boolean(settings.transcoding.types[type.id])}
                          onChange={(value) => updateTranscodingType(type.id, value)}
                        />
                      </SettingRow>
                    ))}

                    <SettingRow title="Respetar el ahorro de datos" description="Si el navegador pide ahorrar datos, se transcodifica todo sin importar el tipo.">
                      <AtomoToggle etiqueta="Respetar el ahorro de datos" checked={settings.transcoding.respectDataSaver} onChange={(value) => updateTranscoding('respectDataSaver', value)} />
                    </SettingRow>
                  </>
                )}
              </section>
            </>
          )}

          {tab === 'video' && (
            <section className="dialog-section">
              <AtomoTexto texto="Videos musicales" tipo="cancion" />
              <SettingRow
                title="Mostrar videos musicales"
                description="Si hay un video para la canción en la carpeta MusicVideos, se muestra en lugar de la carátula (sin sonido: el audio sigue siendo el de la canción). Desactívalo para solo escuchar."
              >
                <AtomoToggle etiqueta="Mostrar videos musicales" checked={settings.musicVideos} onChange={(value) => updateSetting('musicVideos', value)} />
              </SettingRow>
              <SettingRow
                title="Emparejado de videos"
                description="Exacto: artista y título deben ser iguales al de Navidrome (con paréntesis, «Remastered», «Take»...) y el álbum debe coincidir con la carpeta. Flexible: los ignora para encontrar más videos."
              >
                <SegmentedControl
                  etiqueta="Emparejado de videos"
                  options={[{ value: 'exact', label: 'Exacto' }, { value: 'flexible', label: 'Flexible' }]}
                  value={settings.videoMatching}
                  onChange={(value) => updateSetting('videoMatching', value)}
                />
              </SettingRow>
              <SettingRow
                title="Tamaño del video"
                description="Tamaño en la columna izquierda de la pantalla de reproducción. Para verlo grande usa el icono de video de la fila de vistas."
              >
                <SegmentedControl etiqueta="Tamaño del video" options={VIDEO_SIZE_OPTIONS} value={settings.videoSize} onChange={(value) => updateSetting('videoSize', value)} />
              </SettingRow>
              <SettingRow title="Mostrar datos con el video" description="Mantiene el título, artista y datos de la canción debajo del video.">
                <AtomoToggle etiqueta="Mostrar datos con el video" checked={settings.videoShowInfo} onChange={(value) => updateSetting('videoShowInfo', value)} />
              </SettingRow>

              <AtomoTexto texto="Calidad y datos" tipo="cancion" />
              <SettingRow
                title="Calidad del video"
                description="Si junto a un video existe su versión ligera («Título.lite.mp4», hecha con tools/make-lite-videos.sh), Automática la usa en el mini reproductor y en la columna izquierda, y el original solo en la vista de video grande. Ahorro usa siempre la ligera; Original, nunca."
              >
                <SegmentedControl etiqueta="Calidad del video" options={VIDEO_QUALITY_OPTIONS} value={settings.videoQuality} onChange={(value) => updateSetting('videoQuality', value)} />
              </SettingRow>

              <AtomoTexto texto="Conexiones lentas" tipo="cancion" />
              <SettingRow
                title="Carga del video"
                description="Automática: con conexión lenta o ahorro de datos, el video no se descarga hasta que pulses «Cargar video». Manual: nunca se carga solo."
              >
                <SegmentedControl etiqueta="Carga del video" options={VIDEO_LOAD_OPTIONS} value={settings.videoLoadMode} onChange={(value) => updateSetting('videoLoadMode', value)} />
              </SettingRow>
              <SettingRow title="El audio espera al video" description="Si el video se está cargando, la música se pausa (máximo 12 s) hasta que pueda reproducirse sin cortes.">
                <AtomoToggle etiqueta="El audio espera al video" checked={settings.audioWaitsVideo} onChange={(value) => updateSetting('audioWaitsVideo', value)} />
              </SettingRow>
              <SettingRow title="El video espera al audio" description="Si la música se está cargando, el video se detiene y continúa junto con ella.">
                <AtomoToggle etiqueta="El video espera al audio" checked={settings.videoWaitsAudio} onChange={(value) => updateSetting('videoWaitsAudio', value)} />
              </SettingRow>
              <AtomoTexto texto="Si el video se traba 3 veces en 30 segundos, se pausa solo para no afectar el audio y puedes reintentarlo." />
            </section>
          )}

          {tab === 'data' && (
            <section className="dialog-section">
              <AtomoTexto texto="Datos" tipo="cancion" />
              <SettingRow
                title="Usar datos precargados"
                description="Reutiliza lo ya descargado y solo se actualiza con el botón «Recargar» o al refrescar la página. Si lo desactivas, cada pantalla vuelve a pedir sus datos."
              >
                <AtomoToggle etiqueta="Usar datos precargados" checked={settings.useCache} onChange={(value) => updateSetting('useCache', value)} />
              </SettingRow>
              <SettingRow title="Datos guardados" description="Descarta lo almacenado y vuelve a pedir lo que estás viendo.">
                <AtomoBoton texto="Borrar y recargar" tipo="secundario" icono="refresh" onClick={clearStoredData} />
              </SettingRow>
            </section>
          )}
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

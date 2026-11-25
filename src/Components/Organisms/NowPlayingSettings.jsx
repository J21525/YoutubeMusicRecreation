import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoToggle from '../Atoms/generalToggle.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import SettingRow from '../Molecules/SettingRow.jsx';
import QuickPicker from '../Molecules/QuickPicker.jsx';
import { useSettings } from '../../hooks/useSettings.js';
import {
  ACCENT_OPTIONS,
  BACKGROUND_OPTIONS,
  COVER_SIZE_OPTIONS,
  ELEMENT_OPTIONS,
  LYRICS_ALIGN_OPTIONS,
  LYRICS_FONT_OPTIONS,
  LYRICS_SIZE_OPTIONS,
} from '../../config/nowPlayingOptions.js';
import '../Organisms/NowPlayingPanels.css';
import '../Organisms/NowPlayingSettings.css';

const fontPickerOptions = LYRICS_FONT_OPTIONS.map((font) => ({
  value: font.value,
  label: font.label,
  description: 'Aa Bb 123',
  fontFamily: font.stack,
}));

// Apartado de ajustes de la pantalla de reproducción: letra, colores, portada y qué datos se muestran.
// Los cambios se aplican al instante y se recuerdan.
function NowPlayingSettings({ accentColor }) {
  const { settings, updateNowPlaying, updateNowPlayingElement, resetNowPlaying } = useSettings();
  const options = settings.nowPlaying;

  const font = LYRICS_FONT_OPTIONS.find((item) => item.value === options.lyricsFont) ?? LYRICS_FONT_OPTIONS[0];
  const size = LYRICS_SIZE_OPTIONS.find((item) => item.value === options.lyricsSize) ?? LYRICS_SIZE_OPTIONS[1];

  const previewStyle = {
    fontFamily: font.stack,
    fontSize: `calc(22px * var(--text-scale) * ${size.scale})`,
    textAlign: options.lyricsAlign,
  };

  return (
    <div className="np-panel">
      <div className="np-panel-header">
        <h3 className="np-panel-title">Ajustes de la pantalla de reproducción</h3>
        <AtomoBoton texto="Restablecer" tipo="secundario" icono="refresh" onClick={resetNowPlaying} />
      </div>

      <section className="np-card np-settings-preview" aria-label="Vista previa de la letra">
        <p style={{ ...previewStyle, opacity: 0.4 }}>Una línea anterior de la canción</p>
        <p style={{ ...previewStyle, color: accentColor, fontWeight: 800 }}>Así se verá la letra activa</p>
        <p style={{ ...previewStyle, opacity: 0.4 }}>Y la línea que viene después</p>
      </section>

      <section className="np-card">
        <h4 className="np-card-title">Letra</h4>
        <div className="np-settings-block">
          <span className="np-settings-label">Tipografía</span>
          <QuickPicker
            compact
            etiqueta="Tipografía de la letra"
            options={fontPickerOptions}
            value={options.lyricsFont}
            onChange={(value) => updateNowPlaying('lyricsFont', value)}
          />
        </div>
        <SettingRow title="Tamaño" description="Tamaño del texto de la letra.">
          <SegmentedControl
            etiqueta="Tamaño de la letra"
            options={LYRICS_SIZE_OPTIONS}
            value={options.lyricsSize}
            onChange={(value) => updateNowPlaying('lyricsSize', value)}
          />
        </SettingRow>
        <SettingRow title="Alineación">
          <SegmentedControl
            etiqueta="Alineación de la letra"
            options={LYRICS_ALIGN_OPTIONS}
            value={options.lyricsAlign}
            onChange={(value) => updateNowPlaying('lyricsAlign', value)}
          />
        </SettingRow>
      </section>

      <section className="np-card">
        <h4 className="np-card-title">Colores</h4>
        <div className="np-settings-block">
          <span className="np-settings-label">Color de acento</span>
          <div className="np-swatches" role="radiogroup" aria-label="Color de acento">
            {ACCENT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={options.accent === option.value}
                aria-label={option.label}
                title={option.label}
                className={`np-swatch${options.accent === option.value ? ' activo' : ''}${option.color ? '' : ' cover'}`}
                style={option.color ? { backgroundColor: option.color } : undefined}
                onClick={() => updateNowPlaying('accent', option.value)}
              />
            ))}
          </div>
          <span className="np-hint">Se usa en la línea activa de la letra y en el visualizador.</span>
        </div>
        <SettingRow title="Fondo" description="Qué hay detrás de la portada y la letra.">
          <SegmentedControl
            etiqueta="Fondo"
            options={BACKGROUND_OPTIONS}
            value={options.background}
            onChange={(value) => updateNowPlaying('background', value)}
          />
        </SettingRow>
      </section>

      <section className="np-card">
        <h4 className="np-card-title">Portada</h4>
        <SettingRow title="Tamaño de la portada">
          <SegmentedControl
            etiqueta="Tamaño de la portada"
            options={COVER_SIZE_OPTIONS}
            value={options.coverSize}
            onChange={(value) => updateNowPlaying('coverSize', value)}
          />
        </SettingRow>
      </section>

      <section className="np-card">
        <h4 className="np-card-title">Datos debajo de la portada</h4>
        {ELEMENT_OPTIONS.map((element) => (
          <SettingRow key={element.id} title={element.label}>
            <AtomoToggle
              checked={options.elements[element.id]}
              onChange={(visible) => updateNowPlayingElement(element.id, visible)}
              etiqueta={`Mostrar ${element.label}`}
            />
          </SettingRow>
        ))}
      </section>
    </div>
  );
}

export default NowPlayingSettings;

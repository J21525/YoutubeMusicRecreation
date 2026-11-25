import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoToggle from '../Atoms/generalToggle.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import QuickPicker from '../Molecules/QuickPicker.jsx';
import { usePlayback } from '../../hooks/usePlayback.js';
import { formatTime } from '../../utils/formatTime.js';
import {
  EQ_BAND_LABELS,
  EQ_MAX_GAIN,
  EQ_MIN_GAIN,
  EQ_PRESETS,
  MAX_SPEED,
  MIN_SPEED,
  SLEEP_TIMER_MINUTES,
  SPEED_OPTIONS,
} from '../../config/audioOptions.js';
import '../Organisms/NowPlayingPanels.css';
import '../Organisms/PlaybackControlsView.css';

const speedOptions = SPEED_OPTIONS.map((speed) => ({ value: speed, label: `${speed}×` }));
const presetOptions = EQ_PRESETS.map(({ value, label }) => ({ value, label }));

// Controles de reproducción: velocidad, ecualizador de 10 bandas y temporizador de apagado.
function PlaybackControlsView() {
  const {
    playbackRate,
    setPlaybackRate,
    eqEnabled,
    eqPreset,
    eqGains,
    setEqEnabled,
    setEqGain,
    applyEqPreset,
    isSleepTimerActive,
    sleepAtTrackEnd,
    sleepRemainingMs,
    startSleepTimer,
    sleepAtEndOfTrack,
    cancelSleepTimer,
  } = usePlayback();

  return (
    <div className="np-panel">
      <div className="np-panel-header">
        <h3 className="np-panel-title">Controles de reproducción</h3>
      </div>

      <section className="np-card">
        <h4 className="np-card-title">
          Velocidad
          <span className="playback-value">{playbackRate.toFixed(2)}×</span>
        </h4>
        <SegmentedControl
          etiqueta="Velocidad de reproducción"
          options={speedOptions}
          value={playbackRate}
          onChange={setPlaybackRate}
        />
        <input
          className="np-range playback-speed-slider"
          type="range"
          min={MIN_SPEED}
          max={MAX_SPEED}
          step={0.05}
          value={playbackRate}
          aria-label="Velocidad (ajuste fino)"
          onChange={(event) => setPlaybackRate(Number(event.target.value))}
        />
        <AtomoTexto texto="Cambia la velocidad sin alterar el tono de la voz." />
      </section>

      <section className="np-card">
        <h4 className="np-card-title">
          Ecualizador
          <AtomoToggle checked={eqEnabled} onChange={setEqEnabled} etiqueta="Activar ecualizador" />
        </h4>
        <QuickPicker
          compact
          etiqueta="Preajuste del ecualizador"
          options={eqPreset === 'custom' ? [...presetOptions, { value: 'custom', label: 'Personalizado' }] : presetOptions}
          value={eqPreset}
          onChange={applyEqPreset}
        />
        <div className={`eq-bands${eqEnabled ? '' : ' apagado'}`}>
          {eqGains.map((gain, index) => (
            <label key={EQ_BAND_LABELS[index]} className="eq-band">
              <span className="eq-band-gain">{gain > 0 ? `+${gain}` : gain}</span>
              <input
                className="eq-slider"
                type="range"
                min={EQ_MIN_GAIN}
                max={EQ_MAX_GAIN}
                step={1}
                value={gain}
                aria-label={`Banda de ${EQ_BAND_LABELS[index]} Hz`}
                onChange={(event) => setEqGain(index, Number(event.target.value))}
              />
              <span className="eq-band-label">{EQ_BAND_LABELS[index]}</span>
            </label>
          ))}
        </div>
        <AtomoTexto texto="Valores en dB. Al mover una banda el ecualizador se activa solo." />
      </section>

      <section className="np-card">
        <h4 className="np-card-title">
          Temporizador de apagado
          {isSleepTimerActive && (
            <span className="playback-value">
              {sleepAtTrackEnd ? 'Al terminar la canción' : formatTime(sleepRemainingMs / 1000)}
            </span>
          )}
        </h4>
        <div className="sleep-options">
          {SLEEP_TIMER_MINUTES.map((minutes) => (
            <AtomoBoton
              key={minutes}
              texto={`${minutes} min`}
              tipo="secundario"
              onClick={() => startSleepTimer(minutes)}
            />
          ))}
          <AtomoBoton texto="Fin de la canción" tipo="secundario" onClick={sleepAtEndOfTrack} />
        </div>
        {isSleepTimerActive && (
          <AtomoBoton texto="Cancelar temporizador" icono="close" onClick={cancelSleepTimer} />
        )}
        <AtomoTexto texto="La música se pausará sola cuando se cumpla el tiempo." />
      </section>
    </div>
  );
}

export default PlaybackControlsView;

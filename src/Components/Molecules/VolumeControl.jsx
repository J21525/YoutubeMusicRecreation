import { shortcutOf } from '../../config/shortcuts.js';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import AtomoSlider from '../Atoms/generalSlider.jsx';
import '../Molecules/VolumeControl.css';

// El panel de volumen se despliega hacia arriba al pasar el mouse (o al enfocar con teclado).
// Un clic en el ícono silencia / activa el sonido. La rueda del mouse sube o baja el volumen.
function VolumeControl({ volume, isMuted, onVolumeChange, onToggleMute }) {
  const displayVolume = isMuted ? 0 : volume;
  const icon =
    displayVolume === 0 ? 'volume-mute' : displayVolume < 0.5 ? 'volume-low' : 'volume-high';
  const percentage = Math.round(displayVolume * 100);

  const handleWheel = (event) => {
    const delta = event.deltaY < 0 ? 0.05 : -0.05;
    onVolumeChange(Math.min(1, Math.max(0, Number((displayVolume + delta).toFixed(2)))));
  };

  return (
    <div className="volume-control" onWheel={handleWheel}>
      <div className="volume-popover">
        <span className="volume-percentage">{percentage}%</span>
        <div className="volume-slider-box">
          <AtomoSlider
            orientation="vertical"
            value={displayVolume}
            min={0}
            max={1}
            step={0.01}
            etiqueta="Volumen"
            valueText={`${percentage}%`}
            onChange={onVolumeChange}
          />
        </div>
      </div>
      <AtomoIconButton
        icono={icon}
        etiqueta={isMuted ? 'Activar sonido' : 'Silenciar'}
        atajo={shortcutOf('mute')}
        onClick={onToggleMute}
      />
    </div>
  );
}

export default VolumeControl;

import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import '../Molecules/VolumeControl.css';

function VolumeControl({ volume, isMuted, onVolumeChange, onToggleMute }) {
  const displayVolume = isMuted ? 0 : volume;
  const icon =
    displayVolume === 0 ? 'volume-mute' : displayVolume < 0.5 ? 'volume-low' : 'volume-high';

  return (
    <div className="volume-control">
      <AtomoIconButton icono={icon} etiqueta="Silenciar" onClick={onToggleMute} />
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={displayVolume}
        onChange={(event) => onVolumeChange(Number(event.target.value))}
        aria-label="Volumen"
      />
      <span className="volume-percentage">{Math.round(displayVolume * 100)}%</span>
    </div>
  );
}

export default VolumeControl;

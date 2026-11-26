import { useState } from 'react';
import AtomoSlider from '../Atoms/generalSlider.jsx';
import { formatTime } from '../../utils/formatTime.js';
import '../Molecules/ProgressBar.css';

// Tiempo actual, barra y duración. Mientras se arrastra solo se mueve la barra;
// la canción salta al soltar.
function ProgressBar({ currentTime, duration, onSeek, buffered = [], isBuffering = false }) {
  const [dragValue, setDragValue] = useState(null);
  const shownTime = dragValue ?? currentTime;

  return (
    <div className="progress-bar">
      <span className="progress-time">{formatTime(shownTime)}</span>
      <AtomoSlider
        value={Math.min(shownTime, duration || 0)}
        min={0}
        max={duration || 0}
        step={1}
        etiqueta="Progreso de la canción"
        valueText={`${formatTime(shownTime)} de ${formatTime(duration)}`}
        onChange={setDragValue}
        onCommit={(value) => {
          onSeek(value);
          setDragValue(null);
        }}
        disabled={!duration}
        buffered={buffered}
        isBuffering={isBuffering}
      />
      <span className="progress-time">{formatTime(duration)}</span>
    </div>
  );
}

export default ProgressBar;

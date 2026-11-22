import { useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import { getStreamUrl } from '../../services/navidromeClient';
import { scrobbleSong } from '../../services/musicService';
import './PlayerBar.css';

const formatTime = (seconds) => {
  const safe = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

function PlayerBar({ track, onNext, onPrevious }) {
  const audioRef = useRef(null);
  const scrobbledTrackIdRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  if (!track) return null; // sin canción, no se muestra la barra

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (audio.paused) audio.play();
    else audio.pause();
  };

  const handleSeek = (event) => {
    const newTime = Number(event.target.value);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleTimeUpdate = (event) => {
    const audio = event.currentTarget;
    setCurrentTime(audio.currentTime);

    // Cuenta como reproducción al llegar a la mitad (máximo 4 minutos)
    const threshold = Math.min((audio.duration || track.duration || 0) / 2, 240);
    const alreadyCounted = scrobbledTrackIdRef.current === track.id;
    if (!alreadyCounted && threshold > 0 && audio.currentTime >= threshold) {
      scrobbledTrackIdRef.current = track.id;
      scrobbleSong(track.id);
    }
  };

  return (
    <footer className="player-bar">
      <audio
        ref={audioRef}
        src={getStreamUrl(track.id)}
        autoPlay
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={onNext}
      />

      <div className="player-controls">
        <button type="button" onClick={onPrevious} aria-label="Anterior">⏮</button>
        <button type="button" onClick={handleTogglePlay} aria-label="Reproducir o pausar">
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button type="button" onClick={onNext} aria-label="Siguiente">⏭</button>
      </div>

      <div className="player-progress">
        <span>{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration || track.duration || 0}
          step="1"
          value={currentTime}
          onChange={handleSeek}
        />
        <span>{formatTime(duration || track.duration)}</span>
      </div>

      <div className="player-info">
        <img className="player-cover" src={track.coverUrl} alt={track.title} />
        <div>
          <AtomoTexto texto={track.title} tipo="cancion" />
          <AtomoTexto texto={track.artist} tipo="secundario" />
        </div>
      </div>
    </footer>
  );
}

export default PlayerBar;
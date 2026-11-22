import { useEffect, useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import VolumeControl from '../Molecules/VolumeControl.jsx';
import LyricsPanel from './LyricsPanel.jsx';
import QueuePanel from './QueuePanel.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { getStreamUrl } from '../../services/navidromeClient';
import { scrobbleSong } from '../../services/musicService';
import { formatTime } from '../../utils/formatTime.js';
import './PlayerBar.css';

function PlayerBar() {
  const { currentTrack: track, queue, currentIndex, playAt, playNext, playPrevious } = usePlayer();

  const audioRef = useRef(null);
  const scrobbledTrackIdRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [openPanel, setOpenPanel] = useState(null); // null | 'lyrics' | 'queue'

  // El volumen se aplica directamente al elemento <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted, track]);

  if (!track) return null;

  const togglePanel = (name) => setOpenPanel((current) => (current === name ? null : name));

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

  const handleVolumeChange = (value) => {
    setVolume(value);
    if (value > 0) setIsMuted(false);
  };

  const handleTimeUpdate = (event) => {
    const audio = event.currentTarget;
    setCurrentTime(audio.currentTime);

    const threshold = Math.min((audio.duration || track.duration || 0) / 2, 240);
    const alreadyCounted = scrobbledTrackIdRef.current === track.id;
    if (!alreadyCounted && threshold > 0 && audio.currentTime >= threshold) {
      scrobbledTrackIdRef.current = track.id;
      scrobbleSong(track.id);
    }
  };

  return (
    <>
      {openPanel === 'lyrics' && (
        <LyricsPanel
          trackId={track.id}
          title={track.title}
          artist={track.artist}
          currentTime={currentTime}
        />
      )}
      {openPanel === 'queue' && (
        <QueuePanel queue={queue} currentIndex={currentIndex} onSelect={playAt} />
      )}

      <footer className="player-bar">
        <audio
          ref={audioRef}
          src={getStreamUrl(track.id)}
          autoPlay
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onEnded={playNext}
        />

        <div className="player-controls">
          <AtomoIconButton icono="⏮" etiqueta="Anterior" onClick={playPrevious} />
          <AtomoIconButton
            icono={isPlaying ? '⏸' : '▶'}
            etiqueta="Reproducir o pausar"
            onClick={handleTogglePlay}
          />
          <AtomoIconButton icono="⏭" etiqueta="Siguiente" onClick={playNext} />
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
          <div className="player-info-text">
            {track.albumId ? (
              <AtomoEnlace texto={track.title} to={`/album/${track.albumId}`} tipo="cancion" />
            ) : (
              <AtomoTexto texto={track.title} tipo="cancion" />
            )}
            {track.artistId ? (
              <AtomoTexto>
                <AtomoEnlace texto={track.artist} to={`/artist/${track.artistId}`} />
              </AtomoTexto>
            ) : (
              <AtomoTexto texto={track.artist} />
            )}
          </div>
        </div>

        <div className="player-actions">
          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={handleVolumeChange}
            onToggleMute={() => setIsMuted((muted) => !muted)}
          />
          <AtomoIconButton
            icono="🎤"
            etiqueta="Letra"
            activo={openPanel === 'lyrics'}
            onClick={() => togglePanel('lyrics')}
          />
          <AtomoIconButton
            icono="☰"
            etiqueta="Cola de reproducción"
            activo={openPanel === 'queue'}
            onClick={() => togglePanel('queue')}
          />
        </div>
      </footer>
    </>
  );
}

export default PlayerBar;
import { useEffect, useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import VolumeControl from '../Molecules/VolumeControl.jsx';
import AddToPlaylistMenu from '../Molecules/AddToPlaylistMenu.jsx';
import LyricsPanel from './LyricsPanel.jsx';
import QueuePanel from './QueuePanel.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { getStreamUrl } from '../../services/navidromeClient';
import { scrobbleSong } from '../../services/musicService';
import { formatTime } from '../../utils/formatTime.js';
import './PlayerBar.css';

function PlayerBar() {
  const {
    currentTrack: track,
    queue,
    currentIndex,
    isShuffled,
    repeatMode,
    playAt,
    playNext,
    playPrevious,
    removeFromQueue,
    clearQueue,
    toggleShuffle,
    cycleRepeatMode,
  } = usePlayer();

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

  const seekTo = (seconds) => {
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  const handleStop = () => {
    audioRef.current.pause();
    seekTo(0);
  };

  // Si ya pasaron más de 3 segundos, "anterior" reinicia la canción (como en otros reproductores)
  const handlePrevious = () => {
    if (audioRef.current.currentTime > 3) seekTo(0);
    else playPrevious();
  };

  const handleEnded = () => {
    const shouldRestart = repeatMode === 'one' || (repeatMode === 'all' && queue.length === 1);
    if (shouldRestart) {
      seekTo(0);
      audioRef.current.play().catch(() => {});
      return;
    }
    playNext();
  };

  const handleVolumeChange = (value) => {
    setVolume(value);
    if (value > 0) setIsMuted(false);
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
    <>
      {openPanel === 'lyrics' && (
        <LyricsPanel
          trackId={track.id}
          title={track.title}
          artist={track.artist}
          currentTime={currentTime}
          onSeek={seekTo}
        />
      )}
      {openPanel === 'queue' && (
        <QueuePanel
          queue={queue}
          currentIndex={currentIndex}
          onSelect={playAt}
          onRemove={removeFromQueue}
          onClear={clearQueue}
        />
      )}

      <footer className="player-bar">
        <audio
          ref={audioRef}
          src={getStreamUrl(track.id)}
          autoPlay
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEmptied={() => setCurrentTime(0)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onEnded={handleEnded}
          onWaiting={() => console.log('[audio] waiting', audioRef.current?.readyState)}
          onStalled={() => console.log('[audio] stalled')}
          onError={(event) => {
            const audioElement = event.currentTarget;
            console.log('[audio] error', audioElement.error?.code, audioElement.error?.message);
          }}
        />

        <div className="player-controls">
          <AtomoIconButton icono="stop" etiqueta="Detener" onClick={handleStop} />
          <AtomoIconButton
            icono="shuffle"
            etiqueta={isShuffled ? 'Desactivar aleatorio' : 'Activar aleatorio'}
            activo={isShuffled}
            onClick={toggleShuffle}
          />
          <AtomoIconButton icono="previous" etiqueta="Pista anterior" onClick={handlePrevious} />
          <AtomoIconButton
            icono={isPlaying ? 'pause' : 'play'}
            etiqueta={isPlaying ? 'Pausar' : 'Reproducir'}
            onClick={handleTogglePlay}
            grande
          />
          <AtomoIconButton icono="next" etiqueta="Pista siguiente" onClick={playNext} />
          <AtomoIconButton
            icono={repeatMode === 'one' ? 'repeat-one' : 'repeat'}
            etiqueta={
              repeatMode === 'off'
                ? 'Repetir: desactivado'
                : repeatMode === 'all'
                  ? 'Repetir: toda la cola'
                  : 'Repetir: esta canción'
            }
            activo={repeatMode !== 'off'}
            onClick={cycleRepeatMode}
          />
        </div>

        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || track.duration || 0}
            step="1"
            value={currentTime}
            onChange={(event) => seekTo(Number(event.target.value))}
            aria-label="Progreso de la canción"
          />
          <span>{formatTime(duration || track.duration)}</span>
        </div>

        <div className="player-info">
          <img className="player-cover" src={track.coverUrl} alt="" />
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
          <AddToPlaylistMenu songId={track.id} placement="up" />
          <AtomoIconButton
            icono="lyrics"
            etiqueta="Letra"
            activo={openPanel === 'lyrics'}
            onClick={() => togglePanel('lyrics')}
          />
          <AtomoIconButton
            icono="queue"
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

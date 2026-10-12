import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import VolumeControl from '../Molecules/VolumeControl.jsx';
import ProgressBar from '../Molecules/ProgressBar.jsx';
import AddToPlaylistMenu from '../Molecules/AddToPlaylistMenu.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useUi } from '../../hooks/useUi.js';
import { useFavorites } from '../../hooks/useFavorites.js';
import { shortcutOf } from '../../config/shortcuts.js';
import '../Organisms/PlayerBar.css';

const REPEAT_LABELS = {
  off: 'Repetir: desactivado',
  all: 'Repetir: toda la cola',
  one: 'Repetir: esta canción',
};

// Barra de reproducción: es el pie permanente de la cuadrícula de la app, no flota sobre el contenido.
// Izquierda: portada y datos de la pista · Centro: controles y progreso · Derecha: acciones.
function PlayerBar() {
  const {
    currentTrack: track,
    isShuffled,
    repeatMode,
    playNext,
    toggleShuffle,
    cycleRepeatMode,
  } = usePlayer();
  const {
    isPlaying,
    currentTime,
    duration,
    bufferedRanges,
    isBuffering,
    volume,
    isMuted,
    seekTo,
    togglePlay,
    stop,
    previous,
    changeVolume,
    toggleMute,
  } = usePlayback();
  const { sidePanel, toggleSidePanel, isNowPlayingOpen, openNowPlaying, closeNowPlaying } = useUi();
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!track) return null;

  const favorite = isFavorite(track);

  return (
    <footer className="player-bar">
      <div className="player-info">
        <button
          type="button"
          className="player-cover-button"
          onClick={isNowPlayingOpen ? closeNowPlaying : openNowPlaying}
          aria-label="Abrir pantalla de reproducción"
        >
          <img className="player-cover" src={track.coverUrl} alt="" />
        </button>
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
          {track.album && <AtomoTexto texto={track.album} />}
        </div>
      </div>

      <div className="player-center">
        <div className="player-controls">
          <AtomoIconButton icono="stop" etiqueta="Detener" atajo={shortcutOf('stop')} onClick={stop} />
          <AtomoIconButton
            icono="shuffle"
            etiqueta={isShuffled ? 'Desactivar aleatorio' : 'Activar aleatorio'}
            atajo={shortcutOf('shuffle')}
            activo={isShuffled}
            onClick={toggleShuffle}
          />
          <AtomoIconButton icono="previous" etiqueta="Pista anterior" atajo={shortcutOf('previous')} onClick={previous} />
          <AtomoIconButton
            icono={isPlaying ? 'pause' : 'play'}
            etiqueta={isPlaying ? 'Pausar' : 'Reproducir'}
            atajo={shortcutOf('playPause')}
            onClick={togglePlay}
            grande
          />
          <AtomoIconButton icono="next" etiqueta="Pista siguiente" atajo={shortcutOf('next')} onClick={playNext} />
          <AtomoIconButton
            icono={repeatMode === 'one' ? 'repeat-one' : 'repeat'}
            etiqueta={REPEAT_LABELS[repeatMode]}
            atajo={shortcutOf('repeat')}
            activo={repeatMode !== 'off'}
            onClick={cycleRepeatMode}
          />
        </div>
        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          onSeek={seekTo}
          buffered={bufferedRanges}
          isBuffering={isBuffering}
        />
      </div>

      <div className="player-actions">
        <VolumeControl
          volume={volume}
          isMuted={isMuted}
          onVolumeChange={changeVolume}
          onToggleMute={toggleMute}
        />
        <AtomoIconButton
          icono={favorite ? 'heart' : 'heart-outline'}
          etiqueta={favorite ? 'Quitar de favoritos' : 'Marcar como favorita'}
          atajo={shortcutOf('favorite')}
          activo={favorite}
          onClick={() => toggleFavorite(track)}
        />
        <AddToPlaylistMenu songId={track.id} placement="up" />
        <AtomoIconButton
          icono="lyrics"
          etiqueta="Letra"
          atajo={shortcutOf('lyrics')}
          activo={sidePanel === 'lyrics'}
          onClick={() => toggleSidePanel('lyrics')}
        />
        <AtomoIconButton
          icono="queue"
          etiqueta="Cola de reproducción"
          atajo={shortcutOf('queue')}
          activo={sidePanel === 'queue'}
          onClick={() => toggleSidePanel('queue')}
        />
        <AtomoIconButton
          icono="expand"
          etiqueta={isNowPlayingOpen ? 'Cerrar pantalla de reproducción' : 'Pantalla de reproducción'}
          atajo={shortcutOf('nowPlaying')}
          activo={isNowPlayingOpen}
          onClick={isNowPlayingOpen ? closeNowPlaying : openNowPlaying}
        />
      </div>
    </footer>
  );
}

export default PlayerBar;

import AtomoBoton from '../Atoms/generalbutton.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import '../Molecules/PlaybackActions.css';

// Los 4 botones de reproducción para cualquier lista de pistas (tracks)
function PlaybackActions({ tracks }) {
  const { playQueue, playShuffled, enqueueNext, enqueueLast } = usePlayer();
  const isEmpty = tracks.length === 0;

  return (
    <div className="playback-actions">
      <AtomoBoton texto="Reproducir" tipo="primario" icono="play" disabled={isEmpty} onClick={() => playQueue(tracks)} />
      <AtomoBoton texto="Aleatorio" tipo="primario" icono="shuffle" disabled={isEmpty} onClick={() => playShuffled(tracks)} />
      <AtomoBoton texto="Siguiente" tipo="primario" icono="queue-next" disabled={isEmpty} onClick={() => enqueueNext(tracks)} />
      <AtomoBoton texto="Al final" tipo="primario" icono="next" disabled={isEmpty} onClick={() => enqueueLast(tracks)} />
    </div>
  );
}

export default PlaybackActions;

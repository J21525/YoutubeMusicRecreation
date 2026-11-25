import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QueueItem from '../Molecules/QueueItem.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { loadSuggestedQueue } from '../../services/suggestions.js';
import { mapSongToTrack } from '../../utils/mappers.js';
import '../Organisms/NowPlayingPanels.css';

// Cola sugerida a partir de la canción que suena. Solo se MUESTRA: la cola real no cambia
// hasta que el usuario hace clic en una de estas canciones; entonces esta pasa a ser la cola.
function SuggestedQueueView({ track }) {
  const { playQueue } = usePlayer();
  const { data, isLoading, isFetching, error, refetch } = useRemoteData(loadSuggestedQueue, {
    id: track.id,
    genre: track.genre,
  });

  const tracks = (data ?? []).map(mapSongToTrack);

  return (
    <div className="np-panel">
      <div className="np-panel-header">
        <div>
          <h3 className="np-panel-title">Cola sugerida</h3>
          <AtomoTexto texto={`Basada en «${track.title}»`} />
        </div>
        <AtomoBoton
          texto={isFetching ? 'Generando...' : 'Regenerar'}
          tipo="secundario"
          icono="refresh"
          disabled={isFetching}
          onClick={() => refetch()}
        />
      </div>

      <AtomoTexto texto="Tu cola actual no cambia hasta que reproduzcas una de estas canciones." />

      {isLoading && <AtomoTexto texto="Generando sugerencias..." />}
      {error && !data && <AtomoTexto texto="No se pudo generar la cola sugerida." />}
      {data && tracks.length === 0 && <AtomoTexto texto="No hay sugerencias para esta canción." />}

      <ul className="panel-list">
        {tracks.map((suggested, index) => (
          <QueueItem
            key={suggested.id}
            track={suggested}
            isActive={false}
            onSelect={() => playQueue(tracks, index)}
          />
        ))}
      </ul>
    </div>
  );
}

export default SuggestedQueueView;

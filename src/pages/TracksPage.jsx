import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import { useFullCollection } from '../hooks/useFullCollection.js';
import { useSongList } from '../hooks/useSongList.js';
import { getAllSongs } from '../services/musicService.js';

const PAGE_SIZE = 500;

function TracksPage() {
  const { items: songs, isLoading, isLoadingMore, error } = useFullCollection(getAllSongs, PAGE_SIZE);
  const { toTracks, listPropsFor } = useSongList();

  return (
    <section>
      <DetailHeader
        label="Biblioteca"
        title="Pistas"
        meta={
          <AtomoTexto
            texto={`${songs.length.toLocaleString('es')} pistas${isLoadingMore ? ' (cargando más…)' : ''}`}
          />
        }
      >
        <PlaybackActions tracks={toTracks(songs)} />
      </DetailHeader>

      {isLoading && <EmptyState message="Cargando pistas..." />}
      {error && songs.length === 0 && <EmptyState message="No se pudieron cargar las pistas." />}
      {!isLoading && (songs.length > 0 || !error) && (
        <TrackList
          songs={songs}
          lead="cover"
          showAlbum
          showPlays
          showToolbar
          emptyMessage="Tu biblioteca no tiene pistas todavía."
          {...listPropsFor(songs)}
        />
      )}
    </section>
  );
}

export default TracksPage;

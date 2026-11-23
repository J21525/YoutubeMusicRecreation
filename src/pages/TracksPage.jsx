import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import { usePagedList } from '../hooks/usePagedList.js';
import { useSongList } from '../hooks/useSongList.js';
import { getAllSongs } from '../services/musicService.js';

const PAGE_SIZE = 60;

function TracksPage() {
  const { items: songs, hasMore, isLoading, error, loadMore } = usePagedList(getAllSongs, PAGE_SIZE);
  const { toTracks, listPropsFor } = useSongList();

  return (
    <section>
      <DetailHeader
        label="Biblioteca"
        title="Pistas"
        meta={<AtomoTexto texto={`${songs.length} pistas cargadas${hasMore ? ' (hay más)' : ''}`} />}
      >
        <PlaybackActions tracks={toTracks(songs)} />
      </DetailHeader>

      {error && <EmptyState message="No se pudieron cargar las pistas." />}
      {!error && (songs.length > 0 || !isLoading) && (
        <TrackList songs={songs} lead="cover" showAlbum showPlays {...listPropsFor(songs)} />
      )}
      {isLoading && <EmptyState message="Cargando pistas..." />}
      {hasMore && !isLoading && !error && (
        <div className="load-more">
          <AtomoBoton texto="Cargar más" onClick={loadMore} />
        </div>
      )}
    </section>
  );
}

export default TracksPage;

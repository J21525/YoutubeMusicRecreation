import AtomoTexto from '../Components/Atoms/generalText.jsx';
import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSongList } from '../hooks/useSongList.js';
import { getStarredSongs } from '../services/musicService.js';

function FavoritesPage() {
  const { data, isLoading, error } = useRemoteData(getStarredSongs, null);
  const { toTracks, listPropsFor } = useSongList();
  const songs = data ?? [];

  return (
    <section>
      <DetailHeader
        label="Biblioteca"
        title="Canciones favoritas"
        meta={<AtomoTexto texto={`${songs.length} canciones`} />}
      >
        <PlaybackActions tracks={toTracks(songs)} />
      </DetailHeader>

      {isLoading && <EmptyState message="Cargando favoritos..." />}
      {error && <EmptyState message="No se pudieron cargar tus favoritos." />}
      {!isLoading && !error && (
        <TrackList
          songs={songs}
          lead="cover"
          showAlbum
          showPlays
          emptyMessage="Todavía no tienes favoritas. Pulsa el corazón en cualquier canción para guardarla aquí."
          {...listPropsFor(songs)}
        />
      )}
    </section>
  );
}

export default FavoritesPage;

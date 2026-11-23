import { useParams } from 'react-router-dom';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import GenreChips from './GenreChips.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSongList } from '../hooks/useSongList.js';
import { getSongsByGenre } from '../services/musicService.js';

function GenrePage() {
  const { genreName } = useParams();
  const { data, isLoading, error } = useRemoteData(getSongsByGenre, genreName);
  const { toTracks, listPropsFor } = useSongList();
  const songs = data ?? [];

  return (
    <>
      <GenreChips activeGenre={genreName} />

      {isLoading && <EmptyState message="Cargando canciones..." />}
      {!isLoading && error && <EmptyState message="No se pudieron cargar las canciones de este género." />}

      {!isLoading && !error && (
        <>
          <DetailHeader
            label="Género"
            title={genreName}
            meta={<AtomoTexto texto={`${songs.length} canciones`} />}
          >
            <PlaybackActions tracks={toTracks(songs)} />
          </DetailHeader>
          <TrackList
            songs={songs}
            lead="cover"
            showAlbum
            emptyMessage="No hay canciones en este género."
            {...listPropsFor(songs)}
          />
        </>
      )}
    </>
  );
}

export default GenrePage;

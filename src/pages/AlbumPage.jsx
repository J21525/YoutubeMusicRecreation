import { useParams } from 'react-router-dom';
import AtomoImagen from '../Components/Atoms/generalImage.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoEnlace from '../Components/Atoms/generalLink.jsx';
import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import ExternalLinks from '../Components/Molecules/ExternalLinks.jsx';
import TagList from '../Components/Molecules/TagList.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSongList } from '../hooks/useSongList.js';
import { getAlbumDetails } from '../services/musicService.js';
import { getAlbumCoverUrl } from '../utils/mappers.js';
import { formatBytes, formatDuration } from '../utils/formatTime.js';
import { buildAlbumLinks } from '../utils/externalLinks.js';

// Navidrome entrega los géneros de varias formas según la versión; unificamos
const readGenres = (album) => {
  if (album.genres?.length) return album.genres.map((genre) => genre.name);
  if (album.genre) return album.genre.split(/[;/]/).map((genre) => genre.trim()).filter(Boolean);
  return [];
};

function AlbumPage() {
  const { albumId } = useParams();
  const { data: album, isLoading, error } = useRemoteData(getAlbumDetails, albumId);
  const { toTracks, listPropsFor, playAll } = useSongList();

  if (isLoading) return <EmptyState message="Cargando álbum..." />;
  if (error || !album) return <EmptyState message="No se pudo cargar el álbum." />;

  const songs = album.song ?? [];
  const totalSize = songs.reduce((sum, song) => sum + (song.size ?? 0), 0);
  const totalPlays = album.playCount ?? songs.reduce((sum, song) => sum + (song.playCount ?? 0), 0);

  const details = [
    album.year,
    `${songs.length} pistas`,
    formatDuration(album.duration),
    totalSize > 0 && formatBytes(totalSize),
    `${totalPlays} reproducciones`,
  ]
    .filter(Boolean)
    .join(' • ');

  const genres = readGenres(album).map((name) => ({
    id: name,
    label: name,
    to: `/genre/${encodeURIComponent(name)}`,
  }));
  const labels = (album.recordLabels ?? []).map((label) => ({ id: label.name, label: label.name }));
  const links = buildAlbumLinks({
    name: album.name,
    artist: album.artist,
    musicBrainzId: album.musicBrainzId,
  });

  return (
    <section>
      <DetailHeader
        image={
          <AtomoImagen
            imagen={getAlbumCoverUrl(album, 500)}
            textoAlt={album.name}
            tipo="grande"
            onClick={() => playAll(songs)}
          />
        }
        label="Álbum"
        title={album.name}
        meta={
          <>
            <AtomoTexto texto={details} />
            <AtomoTexto>
              {album.artistId ? (
                <AtomoEnlace texto={album.artist} to={`/artist/${album.artistId}`} />
              ) : (
                album.artist
              )}
            </AtomoTexto>
          </>
        }
      >
        <PlaybackActions tracks={toTracks(songs)} />
      </DetailHeader>

      <div className="detail-layout">
        <div className="detail-main">
          <TrackList songs={songs} lead="number" showPlays {...listPropsFor(songs)} />
        </div>
        <aside className="detail-aside">
          <TagList title="Géneros" items={genres} />
          <TagList title="Sello discográfico" items={labels} />
          <ExternalLinks links={links} />
        </aside>
      </div>
    </section>
  );
}

export default AlbumPage;

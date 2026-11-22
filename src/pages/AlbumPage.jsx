import { useParams } from 'react-router-dom';
import AtomoImagen from '../Components/Atoms/generalImage.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import AtomoEnlace from '../Components/Atoms/generalLink.jsx';
import TrackRow from '../Components/Molecules/TrackRow.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { getAlbumDetails } from '../services/musicService.js';
import { getCoverArtUrl } from '../services/navidromeClient.js';
import { mapSongToTrack } from '../utils/mappers.js';
import { formatTime } from '../utils/formatTime.js';
import './AlbumPage.css';

function AlbumPage() {
  const { albumId } = useParams();
  const { data: album, isLoading, error } = useRemoteData(getAlbumDetails, albumId);
  const { playQueue, currentTrack } = usePlayer();

  if (isLoading) return <p>Cargando álbum...</p>;
  if (error || !album) return <p>No se pudo cargar el álbum.</p>;

  const tracks = (album.song ?? []).map(mapSongToTrack);
  const details = [album.year, `${album.songCount} canciones`, formatTime(album.duration)]
    .filter(Boolean)
    .join(' - ');

  return (
    <section className="album-page">
      <header className="album-header">
        <AtomoImagen
          imagen={getCoverArtUrl(album.coverArt, 400)}
          textoAlt={album.name}
          tipo="album"
          onClick={() => playQueue(tracks)}
        />
        <div className="album-header-info">
          <AtomoTexto texto={album.name} tipo="seccion" />
          <AtomoTexto>
            <AtomoEnlace texto={album.artist} to={`/artist/${album.artistId}`} />
            {` - ${details}`}
          </AtomoTexto>
          <AtomoBoton texto="Reproducir" tipo="primario" onClick={() => playQueue(tracks)} />
        </div>
      </header>

      <ul className="track-list">
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            number={index + 1}
            title={track.title}
            artist={track.artist}
            duration={track.duration}
            isActive={currentTrack?.id === track.id}
            onPlay={() => playQueue(tracks, index)}
          />
        ))}
      </ul>
    </section>
  );
}

export default AlbumPage;
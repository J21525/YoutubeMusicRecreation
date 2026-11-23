import { useParams } from 'react-router-dom';
import AtomoImagen from '../Components/Atoms/generalImage.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import ExternalLinks from '../Components/Molecules/ExternalLinks.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSongList } from '../hooks/useSongList.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { getArtistPage } from '../services/musicService.js';
import { getArtistPhotoUrl, mapAlbumToCard } from '../utils/mappers.js';
import { isFullAlbum, isSmallRelease } from '../utils/releaseKind.js';
import { buildArtistLinks } from '../utils/externalLinks.js';

const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

function ArtistPage() {
  const { artistId } = useParams();
  const { data, isLoading, error } = useRemoteData(getArtistPage, artistId);
  const { playItem } = usePlayer();
  const { toTracks, listPropsFor } = useSongList();

  if (isLoading) return <EmptyState message="Cargando artista..." />;
  if (error || !data?.artist) return <EmptyState message="No se pudo cargar el artista." />;

  const { artist, info, songs } = data;
  const releases = artist.album ?? [];
  const albums = releases.filter(isFullAlbum).map(mapAlbumToCard);
  const smallReleases = releases.filter(isSmallRelease).map(mapAlbumToCard);
  const favoriteSongs = songs.filter((song) => Boolean(song.starred));

  const links = buildArtistLinks({
    name: artist.name,
    musicBrainzId: artist.musicBrainzId ?? info.musicBrainzId,
    lastFmUrl: info.lastFmUrl,
  });

  return (
    <section>
      <DetailHeader
        image={
          <AtomoImagen
            imagen={getArtistPhotoUrl(artist, 500)}
            textoAlt={artist.name}
            tipo="artista-grande"
          />
        }
        label="Artista"
        title={artist.name}
        meta={
          <AtomoTexto
            texto={`${releases.length} ${releases.length === 1 ? 'álbum' : 'álbumes'} • ${songs.length} pistas`}
          />
        }
      >
        <PlaybackActions tracks={toTracks(songs)} />
      </DetailHeader>

      <div className="page-quicklinks">
        <AtomoBoton texto="Ver discografía" tipo="secundario" onClick={() => scrollToSection('artist-discography')} />
      </div>

      <div className="page-section">
        <ExternalLinks links={links} />
      </div>

      <section className="page-section">
        <AtomoTexto texto={`Canciones favoritas (${favoriteSongs.length})`} tipo="seccion" />
        <TrackList
          songs={favoriteSongs}
          lead="cover"
          showAlbum
          emptyMessage="Aún no marcas canciones de este artista como favoritas. Pulsa el corazón en cualquier pista."
          {...listPropsFor(favoriteSongs)}
        />
      </section>

      <section className="page-section" id="artist-discography">
        <AtomoTexto texto="Álbumes" tipo="seccion" />
        <CardGrid items={albums} onPlayItem={playItem} emptyMessage="Este artista no tiene álbumes completos." />
      </section>

      {smallReleases.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Sencillos y EP" tipo="seccion" />
          <CardGrid items={smallReleases} onPlayItem={playItem} />
        </section>
      )}
    </section>
  );
}

export default ArtistPage;

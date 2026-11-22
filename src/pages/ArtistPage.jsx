import { useParams } from 'react-router-dom';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import CarruselMusica from '../Components/Organisms/MusicCarrusel.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { getArtistDetails } from '../services/musicService.js';
import { mapAlbumToCard } from '../utils/mappers.js';

function ArtistPage() {
  const { artistId } = useParams();
  const { data: artist, isLoading, error } = useRemoteData(getArtistDetails, artistId);
  const { playItem } = usePlayer();

  if (isLoading) return <p>Cargando artista...</p>;
  if (error || !artist) return <p>No se pudo cargar el artista.</p>;

  const albums = (artist.album ?? []).map(mapAlbumToCard);

  return (
    <section>
      <AtomoTexto texto={artist.name} tipo="seccion" />
      <AtomoTexto texto={`${artist.albumCount ?? albums.length} álbumes`} />
      <CarruselMusica tituloSeccion="Álbumes" canciones={albums} onPlayItem={playItem} />
    </section>
  );
}

export default ArtistPage;
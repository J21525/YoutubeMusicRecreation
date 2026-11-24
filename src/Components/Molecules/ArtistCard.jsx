import { Link } from 'react-router-dom';
import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import { getArtistPhotoUrl } from '../../utils/mappers.js';
import '../Molecules/ArtistCard.css';

function ArtistCard({ artist, subtitle }) {
  const albumCount = artist.albumCount ?? 0;
  const detail = subtitle ?? `${albumCount} ${albumCount === 1 ? 'álbum' : 'álbumes'}`;

  return (
    <Link to={`/artist/${artist.id}`} className="tarjeta-artista">
      <AtomoImagen imagen={getArtistPhotoUrl(artist, 300)} textoAlt={artist.name} tipo="artista" />
      <AtomoTexto texto={artist.name} tipo="cancion" />
      <AtomoTexto texto={detail} />
    </Link>
  );
}

export default ArtistCard;

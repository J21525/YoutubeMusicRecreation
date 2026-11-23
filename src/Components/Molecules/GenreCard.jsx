import { Link } from 'react-router-dom';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/GenreCard.css';

// Cada género recibe un color propio calculado a partir de su nombre
const hueFromName = (name) =>
  [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 360;

function GenreCard({ genre }) {
  const hue = hueFromName(genre.value);
  const background = `linear-gradient(135deg, hsl(${hue} 50% 32%), hsl(${(hue + 40) % 360} 55% 18%))`;

  return (
    <Link
      to={`/genre/${encodeURIComponent(genre.value)}`}
      className="tarjeta-genero"
      style={{ background }}
    >
      <AtomoTexto texto={genre.value} tipo="cancion" />
      <AtomoTexto texto={`${genre.songCount ?? 0} canciones`} />
    </Link>
  );
}

export default GenreCard;

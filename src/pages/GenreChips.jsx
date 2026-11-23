import { useNavigate } from 'react-router-dom';
import BarraGeneros from '../Components/Molecules/GenresBar.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { getGenres } from '../services/musicService.js';

const MAX_CHIPS = 24; // los géneros con más canciones

// Barra superior de géneros. Al pulsar uno lleva a su lista; al pulsar el activo vuelve al inicio.
function GenreChips({ activeGenre = null }) {
  const navigate = useNavigate();
  const { data: genres } = useRemoteData(getGenres, null);

  const chips = (genres ?? []).slice(0, MAX_CHIPS).map((genre) => ({ id: genre.value, label: genre.value }));
  // Si el género abierto no está entre los más populares, lo agregamos igualmente
  if (activeGenre && !chips.some((chip) => chip.id === activeGenre)) {
    chips.unshift({ id: activeGenre, label: activeGenre });
  }

  return (
    <BarraGeneros
      chips={chips}
      activeId={activeGenre}
      ariaLabel="Géneros"
      onSelect={(genre) => navigate(genre ? `/genre/${encodeURIComponent(genre)}` : '/')}
    />
  );
}

export default GenreChips;

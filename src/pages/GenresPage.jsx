import AtomoTexto from '../Components/Atoms/generalText.jsx';
import GenreCard from '../Components/Molecules/GenreCard.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { getGenres } from '../services/musicService.js';

function GenresPage() {
  const { data: genres, isLoading, error } = useRemoteData(getGenres, null);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Géneros" tipo="seccion" />
      </div>
      {isLoading && <EmptyState message="Cargando géneros..." />}
      {error && <EmptyState message="No se pudieron cargar los géneros." />}
      {genres && genres.length === 0 && <EmptyState message="Tu biblioteca no tiene géneros todavía." />}
      {genres && (
        <div className="grid-generos">
          {genres.map((genre) => (
            <GenreCard key={genre.value} genre={genre} />
          ))}
        </div>
      )}
    </section>
  );
}

export default GenresPage;

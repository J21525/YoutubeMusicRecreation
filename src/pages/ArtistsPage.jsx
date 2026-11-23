import AtomoTexto from '../Components/Atoms/generalText.jsx';
import ArtistCard from '../Components/Molecules/ArtistCard.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { getArtists } from '../services/musicService.js';

function ArtistsPage() {
  const { data: artists, isLoading, error } = useRemoteData(getArtists, null);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Artistas" tipo="seccion" />
      </div>
      {isLoading && <EmptyState message="Cargando artistas..." />}
      {error && <EmptyState message="No se pudieron cargar los artistas." />}
      {artists && artists.length === 0 && <EmptyState message="Tu biblioteca no tiene artistas todavía." />}
      {artists && (
        <div className="grid-artistas">
          {artists.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      )}
    </section>
  );
}

export default ArtistsPage;

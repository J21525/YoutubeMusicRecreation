import AtomoTexto from '../Components/Atoms/generalText.jsx';
import ArtistCard from '../Components/Molecules/ArtistCard.jsx';
import CollectionBrowser from '../Components/Organisms/CollectionBrowser.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { getArtists } from '../services/musicService.js';

const SORT_OPTIONS = {
  name: { label: 'Nombre', type: 'text', getValue: (artist) => artist.name },
  albumCount: { label: 'Álbumes', type: 'number', getValue: (artist) => artist.albumCount ?? 0 },
  songCount: { label: 'Canciones', type: 'number', getValue: (artist) => artist.songCount ?? 0 },
  initial: {
    label: 'Inicial del nombre',
    type: 'text',
    getValue: (artist) => (artist.name ?? '').trim().charAt(0),
  },
  starred: { label: 'Favoritos primero', type: 'number', getValue: (artist) => (artist.starred ? 1 : 0) },
};
const INITIAL_SORT = { key: 'name', direction: 'asc' };
const getSearchText = (artist) => artist.name;

function ArtistsPage() {
  const { data: artists, isLoading, error } = useRemoteData(getArtists, null);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Artistas" tipo="seccion" />
      </div>
      <CollectionBrowser
        items={artists ?? []}
        sortOptions={SORT_OPTIONS}
        initialSort={INITIAL_SORT}
        getSearchText={getSearchText}
        searchPlaceholder="Filtrar por nombre"
        isLoading={isLoading}
        error={error}
        emptyMessage="Tu biblioteca no tiene artistas todavía."
        renderItems={(visibleArtists) => (
          <div className="grid-artistas">
            {visibleArtists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        )}
      />
    </section>
  );
}

export default ArtistsPage;

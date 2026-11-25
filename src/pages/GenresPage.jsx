import AtomoTexto from '../Components/Atoms/generalText.jsx';
import GenreCard from '../Components/Molecules/GenreCard.jsx';
import CollectionBrowser from '../Components/Organisms/CollectionBrowser.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { getGenres } from '../services/musicService.js';

const SORT_OPTIONS = {
  value: { label: 'Nombre', type: 'text', getValue: (genre) => genre.value },
  songCount: { label: 'Canciones', type: 'number', getValue: (genre) => genre.songCount },
  albumCount: { label: 'Álbumes', type: 'number', getValue: (genre) => genre.albumCount },
  songsPerAlbum: {
    label: 'Canciones por álbum',
    type: 'number',
    getValue: (genre) => (genre.albumCount ? genre.songCount / genre.albumCount : 0),
  },
  length: { label: 'Longitud del nombre', type: 'number', getValue: (genre) => genre.value?.length ?? 0 },
};
const INITIAL_SORT = { key: 'songCount', direction: 'desc' };
const getSearchText = (genre) => genre.value;

function GenresPage() {
  const { data: genres, isLoading, error } = useRemoteData(getGenres, null);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Géneros" tipo="seccion" />
      </div>
      <CollectionBrowser
        items={genres ?? []}
        sortOptions={SORT_OPTIONS}
        initialSort={INITIAL_SORT}
        getSearchText={getSearchText}
        searchPlaceholder="Filtrar por nombre"
        isLoading={isLoading}
        error={error}
        emptyMessage="Tu biblioteca no tiene géneros todavía."
        renderItems={(visibleGenres) => (
          <div className="grid-generos">
            {visibleGenres.map((genre) => (
              <GenreCard key={genre.value} genre={genre} />
            ))}
          </div>
        )}
      />
    </section>
  );
}

export default GenresPage;

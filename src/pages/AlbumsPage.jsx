import AtomoTexto from '../Components/Atoms/generalText.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import CollectionBrowser from '../Components/Organisms/CollectionBrowser.jsx';
import { useFullCollection } from '../hooks/useFullCollection.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { getAlbumList } from '../services/musicService.js';
import { mapAlbumToCard } from '../utils/mappers.js';
import { toTimestamp } from '../utils/sortValues.js';

const PAGE_SIZE = 500; // lo máximo que permite la API por petición
const fetchAlbumsPage = (offset, size) => getAlbumList('alphabeticalByName', size, offset);

const SORT_OPTIONS = {
  name: { label: 'Título', type: 'text', getValue: (album) => album.name },
  artist: { label: 'Artista', type: 'text', getValue: (album) => album.artist },
  year: { label: 'Año', type: 'number', getValue: (album) => album.year },
  songCount: { label: 'Canciones', type: 'number', getValue: (album) => album.songCount },
  duration: { label: 'Duración', type: 'number', getValue: (album) => album.duration },
  genre: { label: 'Género', type: 'text', getValue: (album) => album.genre },
  playCount: { label: 'Reproducciones', type: 'number', getValue: (album) => album.playCount ?? 0 },
  created: { label: 'Fecha de adición', type: 'number', getValue: (album) => toTimestamp(album.created) },
  played: { label: 'Última reproducción', type: 'number', getValue: (album) => toTimestamp(album.played) },
  starred: { label: 'Favoritos primero', type: 'number', getValue: (album) => (album.starred ? 1 : 0) },
};
const INITIAL_SORT = { key: 'name', direction: 'asc' };
const getSearchText = (album) => `${album.name} ${album.artist ?? ''} ${album.genre ?? ''}`;

function AlbumsPage() {
  const { playItem } = usePlayer();
  const { items, isLoading, isLoadingMore, error } = useFullCollection(fetchAlbumsPage, PAGE_SIZE);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Álbumes" tipo="seccion" />
      </div>
      <CollectionBrowser
        items={items}
        sortOptions={SORT_OPTIONS}
        initialSort={INITIAL_SORT}
        getSearchText={getSearchText}
        searchPlaceholder="Filtrar por título, artista o género"
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        error={error}
        emptyMessage="Tu biblioteca no tiene álbumes todavía."
        renderItems={(visibleAlbums) => (
          <CardGrid items={visibleAlbums.map(mapAlbumToCard)} onPlayItem={playItem} />
        )}
      />
    </section>
  );
}

export default AlbumsPage;

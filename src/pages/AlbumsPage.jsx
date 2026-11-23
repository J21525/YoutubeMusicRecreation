import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import { usePagedList } from '../hooks/usePagedList.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { getAlbumList } from '../services/musicService.js';
import { mapAlbumToCard } from '../utils/mappers.js';

const PAGE_SIZE = 60;
const fetchAlbumsPage = (offset, size) => getAlbumList('alphabeticalByName', size, offset);

function AlbumsPage() {
  const { playItem } = usePlayer();
  const { items, hasMore, isLoading, error, loadMore } = usePagedList(fetchAlbumsPage, PAGE_SIZE);

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Álbumes" tipo="seccion" />
      </div>
      {error && <EmptyState message="No se pudieron cargar los álbumes." />}
      {!error && (items.length > 0 || !isLoading) && (
        <CardGrid
          items={items.map(mapAlbumToCard)}
          onPlayItem={playItem}
          emptyMessage="Tu biblioteca no tiene álbumes todavía."
        />
      )}
      {isLoading && <EmptyState message="Cargando álbumes..." />}
      {hasMore && !isLoading && !error && (
        <div className="load-more">
          <AtomoBoton texto="Cargar más" onClick={loadMore} />
        </div>
      )}
    </section>
  );
}

export default AlbumsPage;

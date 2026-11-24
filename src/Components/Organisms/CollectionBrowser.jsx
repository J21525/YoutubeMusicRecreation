import CollectionToolbar from '../Molecules/CollectionToolbar.jsx';
import EmptyState from '../Molecules/EmptyState.jsx';
import InfiniteSentinel from '../Molecules/InfiniteSentinel.jsx';
import { useCollectionView } from '../../hooks/useCollectionView.js';

// Explorador de una colección grande (álbumes, artistas, géneros, listas):
// filtro y orden dinámicos en el cliente, y solo se dibuja la primera "página" hasta que el
// usuario baja. La forma de mostrar los elementos la decide la página con `renderItems`
// (por ejemplo una cuadrícula de tarjetas), así no se convierte en una tabla.
function CollectionBrowser({
  items,
  sortOptions,
  getSearchText,
  initialSort,
  searchPlaceholder,
  isLoading,
  isLoadingMore,
  error,
  emptyMessage = 'No hay elementos para mostrar.',
  renderItems,
}) {
  const view = useCollectionView(items, { sortOptions, getSearchText, initialSort });

  if (isLoading) return <EmptyState message="Cargando..." />;
  if (error && items.length === 0) return <EmptyState message="No se pudo cargar la lista." />;
  if (items.length === 0 && !isLoadingMore) return <EmptyState message={emptyMessage} />;

  return (
    <>
      <CollectionToolbar
        searchText={view.searchText}
        onSearchChange={view.setSearchText}
        searchPlaceholder={searchPlaceholder}
        sortOptions={sortOptions}
        sort={view.sort}
        onSortKeyChange={view.setSortKey}
        onToggleDirection={view.toggleDirection}
        visibleCount={view.visibleCount}
        filteredCount={view.filteredCount}
        totalCount={view.totalCount}
        isLoadingMore={isLoadingMore}
      />

      {view.filteredCount === 0 ? (
        <EmptyState message="Ningún elemento coincide con el filtro." />
      ) : (
        renderItems(view.visibleItems)
      )}

      <InfiniteSentinel hasMore={view.hasMore} onVisible={view.showMore} />
    </>
  );
}

export default CollectionBrowser;

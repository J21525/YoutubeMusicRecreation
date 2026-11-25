import CollectionToolbar from '../Molecules/CollectionToolbar.jsx';
import EmptyState from '../Molecules/EmptyState.jsx';
import Pagination from '../Molecules/Pagination.jsx';
import { useCollectionView } from '../../hooks/useCollectionView.js';

const DEFAULT_PAGE_SIZE_OPTIONS = [12, 24, 48, 96];

// Explorador de una colección grande (álbumes, artistas, géneros, listas):
// filtro, orden y paginación en el cliente. La forma de mostrar los elementos la decide la
// página con `renderItems` (por ejemplo una cuadrícula de tarjetas), así no se convierte en una tabla.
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
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  renderItems,
}) {
  const view = useCollectionView(items, {
    sortOptions,
    getSearchText,
    initialSort,
    defaultPageSize: pageSizeOptions[1] ?? pageSizeOptions[0],
  });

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
        filteredCount={view.filteredCount}
        totalCount={view.totalCount}
        isLoadingMore={isLoadingMore}
      />

      {view.filteredCount === 0 ? (
        <EmptyState message="Ningún elemento coincide con el filtro." />
      ) : (
        renderItems(view.pageItems)
      )}

      <Pagination
        page={view.page}
        pageCount={view.pageCount}
        pageSize={view.pageSize}
        totalItems={view.filteredCount}
        pageSizeOptions={pageSizeOptions}
        onPageChange={view.goToPage}
        onPageSizeChange={view.changePageSize}
      />
    </>
  );
}

export default CollectionBrowser;

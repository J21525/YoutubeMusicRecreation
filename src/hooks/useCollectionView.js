import { useMemo, useState } from 'react';

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

// Al cambiar de página volvemos al inicio del contenido
const scrollMainToTop = () => {
  document.querySelector('.contenedor-derecho')?.scrollTo({ top: 0, behavior: 'smooth' });
};

// Filtro, orden y paginación de una lista, todo del lado del cliente.
//
// sortOptions: { clave: { label, type: 'text' | 'number', getValue: (item) => valor } }
// La lista se divide en páginas de `pageSize` elementos (el usuario puede cambiar ese tamaño).
export const useCollectionView = (
  items,
  { sortOptions, getSearchText, initialSort = null, defaultPageSize = 24 },
) => {
  const [searchText, setSearchTextState] = useState('');
  const [sort, setSortState] = useState(initialSort); // { key, direction } | null
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(defaultPageSize);

  const processedItems = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    let result = query
      ? items.filter((item) => getSearchText(item).toLowerCase().includes(query))
      : items;

    const option = sort ? sortOptions[sort.key] : null;
    if (option) {
      const factor = sort.direction === 'asc' ? 1 : -1;
      result = [...result].sort((a, b) => {
        const valueA = option.getValue(a);
        const valueB = option.getValue(b);
        const comparison =
          option.type === 'number'
            ? (valueA ?? 0) - (valueB ?? 0)
            : collator.compare(String(valueA ?? ''), String(valueB ?? ''));
        return comparison * factor;
      });
    }
    return result;
  }, [items, searchText, sort, sortOptions, getSearchText]);

  // Si la lista se acorta (por ejemplo al filtrar), la página actual no puede pasarse del final
  const pageCount = Math.max(1, Math.ceil(processedItems.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * pageSize;

  // Al cambiar el filtro o el orden volvemos a la primera página
  const setSearchText = (value) => {
    setSearchTextState(value);
    setPage(1);
  };

  const setSort = (nextSort) => {
    setSortState(nextSort);
    setPage(1);
  };

  const setSortKey = (key) => {
    if (!key) return setSort(null);
    const type = sortOptions[key]?.type;
    return setSort({ key, direction: type === 'number' ? 'desc' : 'asc' });
  };

  const toggleDirection = () => {
    if (sort) setSort({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
  };

  // Clic en el encabezado de una columna: asc → desc → sin orden
  const cycleSort = (key) => {
    if (sort?.key !== key) return setSortKey(key);
    const firstDirection = sortOptions[key]?.type === 'number' ? 'desc' : 'asc';
    if (sort.direction === firstDirection) return setSort({ key, direction: firstDirection === 'asc' ? 'desc' : 'asc' });
    return setSort(null);
  };

  const goToPage = (nextPage) => {
    setPage(Math.min(Math.max(1, nextPage), pageCount));
    scrollMainToTop();
  };

  const changePageSize = (nextSize) => {
    setPageSizeState(nextSize);
    setPage(1);
  };

  return {
    searchText,
    setSearchText,
    sort,
    setSortKey,
    toggleDirection,
    cycleSort,
    processedItems,
    pageItems: processedItems.slice(pageStart, pageStart + pageSize),
    page: currentPage,
    pageCount,
    pageSize,
    pageStart,
    goToPage,
    changePageSize,
    totalCount: items.length,
    filteredCount: processedItems.length,
  };
};

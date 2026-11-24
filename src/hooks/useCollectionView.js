import { useMemo, useState } from 'react';

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

// Filtro, orden y "carga bajo demanda" de una lista, todo del lado del cliente.
//
// sortOptions: { clave: { label, type: 'text' | 'number', getValue: (item) => valor } }
// Solo se muestran los primeros `pageSize` elementos; el resto espera hasta que el usuario
// llegue al final de la lista (showMore).
export const useCollectionView = (
  items,
  { sortOptions, getSearchText, initialSort = null, pageSize = 50 },
) => {
  const [searchText, setSearchTextState] = useState('');
  const [sort, setSortState] = useState(initialSort); // { key, direction } | null
  const [visibleCount, setVisibleCount] = useState(pageSize);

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

  // Al cambiar el filtro o el orden volvemos a la primera "página"
  const setSearchText = (value) => {
    setSearchTextState(value);
    setVisibleCount(pageSize);
  };

  const setSort = (nextSort) => {
    setSortState(nextSort);
    setVisibleCount(pageSize);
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

  const showMore = () => setVisibleCount((count) => count + pageSize);

  return {
    searchText,
    setSearchText,
    sort,
    setSortKey,
    toggleDirection,
    cycleSort,
    processedItems,
    visibleItems: processedItems.slice(0, visibleCount),
    hasMore: visibleCount < processedItems.length,
    showMore,
    totalCount: items.length,
    filteredCount: processedItems.length,
    visibleCount: Math.min(visibleCount, processedItems.length),
  };
};

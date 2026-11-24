import { useEffect, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { getFunctionId } from '../utils/functionId.js';

// Descarga una colección completa por bloques (por ejemplo 500 pistas por petición).
// El primer bloque aparece enseguida y el resto se va sumando en segundo plano,
// de modo que filtrar y ordenar en el cliente funciona sobre todo lo ya descargado.
// fetchPage(offset, size) debe ser una función estable (definida fuera del componente).
export const useFullCollection = (fetchPage, pageSize = 500) => {
  const query = useInfiniteQuery({
    queryKey: [getFunctionId(fetchPage), 'collection'],
    queryFn: ({ pageParam }) => fetchPage(pageParam, pageSize),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === pageSize ? allPages.length * pageSize : undefined,
  });

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isFetchNextPageError) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const items = useMemo(() => query.data?.pages.flat() ?? [], [query.data]);

  return {
    items,
    isLoading: query.isPending,
    isLoadingMore: Boolean(hasNextPage),
    error: query.error ?? null,
  };
};

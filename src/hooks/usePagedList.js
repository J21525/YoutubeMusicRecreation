import { useEffect, useState } from 'react';

// Lista que crece por páginas: fetchPage(offset, size) -> array
export const usePagedList = (fetchPage, pageSize = 60) => {
  const [page, setPage] = useState(0);
  const [state, setState] = useState({ items: [], hasMore: true, isLoading: true, error: null });

  useEffect(() => {
    let isCancelled = false;

    fetchPage(page * pageSize, pageSize)
      .then((newItems) => {
        if (isCancelled) return;
        setState((previous) => ({
          items: page === 0 ? newItems : [...previous.items, ...newItems],
          hasMore: newItems.length === pageSize,
          isLoading: false,
          error: null,
        }));
      })
      .catch((error) => {
        if (!isCancelled) setState((previous) => ({ ...previous, isLoading: false, error }));
      });

    return () => {
      isCancelled = true;
    };
  }, [fetchPage, page, pageSize]);

  const loadMore = () => {
    setState((previous) => ({ ...previous, isLoading: true }));
    setPage((current) => current + 1);
  };

  return { ...state, loadMore };
};

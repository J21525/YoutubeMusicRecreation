import { useSyncExternalStore } from 'react';

// true cuando la pantalla cumple la regla CSS indicada, ej. '(min-width: 1024px)'
export const useMediaQuery = (query) =>
  useSyncExternalStore(
    (onChange) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );

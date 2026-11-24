import { QueryClient } from '@tanstack/react-query';
import { readStoredSettings } from '../utils/settingsStorage.js';

// Con "datos precargados" activos, lo que ya se pidió se reutiliza hasta que el usuario pulse
// "Recargar" o refresque la página. Desactivados, cada pantalla vuelve a pedir sus datos.
export const buildQueryDefaults = (useCache) => ({
  queries: {
    staleTime: useCache ? Infinity : 0,
    gcTime: useCache ? Infinity : 0,
    refetchOnWindowFocus: false,
    retry: 1,
  },
});

export const queryClient = new QueryClient({
  defaultOptions: buildQueryDefaults(readStoredSettings().useCache),
});

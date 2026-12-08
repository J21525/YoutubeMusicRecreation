import { useIsFetching, useQueryClient } from '@tanstack/react-query';

// Botón "Recargar": marca todos los datos guardados como vencidos y vuelve a pedir
// los que se están viendo. Los demás se piden la próxima vez que se necesiten.
export const useReloadData = () => {
  const queryClient = useQueryClient();
  const fetchingCount = useIsFetching();

  const reload = () => {
    queryClient.invalidateQueries();
  };

  // Libera lo que no se está usando y recarga lo visible
  const clearStoredData = () => {
    queryClient.removeQueries({ type: 'inactive' });
    queryClient.invalidateQueries();
  };

  return { reload, clearStoredData, isReloading: fetchingCount > 0 };
};

import { useQuery } from '@tanstack/react-query';
import { getFunctionId } from '../utils/functionId.js';

// Pide un dato a partir de un parámetro y lo guarda en la caché de datos.
// - Si el parámetro cambia, pide el nuevo dato (o reutiliza el guardado).
// - Para peticiones sin parámetro usa null como segundo argumento.
// IMPORTANTE: fetchData debe ser una función estable (definida fuera del componente),
// porque su identidad forma parte de la clave de caché.
export const useRemoteData = (fetchData, argument) => {
  const query = useQuery({
    queryKey: [getFunctionId(fetchData), argument ?? null],
    queryFn: async () => (await fetchData(argument)) ?? null,
  });

  return {
    data: query.data ?? null,
    error: query.error ?? null,
    isLoading: query.isPending,
    isFetching: query.isFetching,
  };
};

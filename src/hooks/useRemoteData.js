import { useEffect, useState } from 'react';

// Pide un dato a partir de un parámetro. Si el parámetro cambia, vuelve a pedirlo.
// Para peticiones sin parámetro usa null como segundo argumento.
export const useRemoteData = (fetchData, argument) => {
  const [result, setResult] = useState({ argument: undefined, data: null, error: null });

  useEffect(() => {
    let isCancelled = false;

    fetchData(argument)
      .then((data) => {
        if (!isCancelled) setResult({ argument, data, error: null });
      })
      .catch((error) => {
        if (!isCancelled) setResult({ argument, data: null, error });
      });

    return () => {
      isCancelled = true;
    };
  }, [fetchData, argument]);

  // Si el resultado guardado es de otro parámetro, seguimos "cargando"
  const isCurrent = result.argument === argument;
  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    isLoading: !isCurrent,
  };
};

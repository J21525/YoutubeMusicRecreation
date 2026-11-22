import { useEffect, useState } from 'react';

export const useMusicList = (fetchFunction, mapper) => {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false; // evita actualizar si el componente ya desapareció

    fetchFunction()
      .then((data) => {
        if (!isCancelled) setItems(data.map(mapper));
      })
      .catch((err) => {
        if (!isCancelled) setError(err);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []); // [] = solo una vez, al montar

  return { items, isLoading, error };
};
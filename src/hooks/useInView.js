import { useEffect, useState } from 'react';

// Avisa cuándo un elemento se acerca a la pantalla por primera vez. Una vez visto, se queda como visto.
// Respeta el recorte de contenedores con scroll (carruseles, listas), así que lo que está fuera
// de su caja de desplazamiento NO cuenta como visible.
export const useInView = (rootMargin = '200px') => {
  const [node, setNode] = useState(null);
  const [isSeen, setIsSeen] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (!node || isSeen) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setIsSeen(true);
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, isSeen, rootMargin]);

  return [setNode, isSeen];
};

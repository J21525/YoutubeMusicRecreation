import { useEffect, useRef } from 'react';

// Marcador invisible al final de una lista: cuando el usuario se acerca a él se piden más elementos.
// Mientras no se mueva en la lista, los siguientes elementos quedan en espera.
function InfiniteSentinel({ hasMore, onVisible }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!hasMore || !node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onVisible();
      },
      { rootMargin: '500px 0px' }, // empieza a cargar un poco antes de llegar al final
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, onVisible]);

  if (!hasMore) return null;
  return <div ref={ref} className="infinite-sentinel" aria-hidden="true" style={{ height: 1 }} />;
}

export default InfiniteSentinel;

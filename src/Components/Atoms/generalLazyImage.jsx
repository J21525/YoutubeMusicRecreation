import { useState } from 'react';
import { useInView } from '../../hooks/useInView.js';
import '../Atoms/generalLazyImage.css';

// Imagen que NO se descarga hasta que está a punto de verse. Mientras tanto reserva su espacio con
// un esqueleto. Úsala en listas, carruseles y cualquier lugar con muchas portadas.
function AtomoLazyImage({ src, alt = '', className = '' }) {
  const [setNode, isSeen] = useInView();
  const [loadedSrc, setLoadedSrc] = useState(null);

  if (!isSeen || !src) {
    return <span ref={setNode} className={`lazy-image-placeholder ${className}`.trim()} aria-hidden="true" />;
  }

  return (
    <img
      className={`${className} lazy-image${loadedSrc === src ? ' is-loaded' : ''}`.trim()}
      src={src}
      alt={alt}
      decoding="async"
      onLoad={() => setLoadedSrc(src)}
      onError={() => setLoadedSrc(src)}
    />
  );
}

export default AtomoLazyImage;

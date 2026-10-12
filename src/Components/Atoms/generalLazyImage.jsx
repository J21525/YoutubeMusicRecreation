import { useEffect, useState } from 'react';
import { useInView } from '../../hooks/useInView.js';
import { getCachedCoverUrl, isCoverUrl } from '../../services/coverCache.js';
import '../Atoms/generalLazyImage.css';

// Imagen que NO se descarga hasta que está a punto de verse. Mientras tanto reserva su espacio con un esqueleto.
// Las portadas de Navidrome pasan por un caché local (services/coverCache.js): se descargan una sola vez.
function AtomoLazyImage({ src, alt = '', className = '' }) {
  const [setNode, isSeen] = useInView();
  const [resolved, setResolved] = useState({ source: null, url: null });
  const [loadedSrc, setLoadedSrc] = useState(null);

  const needsCache = Boolean(src) && isCoverUrl(src);

  useEffect(() => {
    if (!isSeen || !needsCache) return undefined;
    let cancelled = false;
    getCachedCoverUrl(src).then((url) => {
      if (!cancelled) setResolved({ source: src, url });
    });
    return () => {
      cancelled = true;
    };
  }, [isSeen, needsCache, src]);

  const finalSrc = needsCache ? (resolved.source === src ? resolved.url : null) : src;

  if (!isSeen || !finalSrc) {
    return <span ref={setNode} className={`lazy-image-placeholder ${className}`.trim()} aria-hidden="true" />;
  }

  return (
    <img
      className={`${className} lazy-image${loadedSrc === finalSrc ? ' is-loaded' : ''}`.trim()}
      src={finalSrc}
      alt={alt}
      decoding="async"
      onLoad={() => setLoadedSrc(finalSrc)}
      onError={() => setLoadedSrc(finalSrc)}
    />
  );
}

export default AtomoLazyImage;

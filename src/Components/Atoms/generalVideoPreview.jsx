import { useInView } from '../../hooks/useInView.js';
import { isSlowConnection } from '../../utils/connection.js';
import '../Atoms/generalVideoPreview.css';

// Fotograma del video como vista previa de una tarjeta. Solo pide los metadatos y un instante del video
// (#t=2), y únicamente cuando la tarjeta está a punto de verse. Con conexión lenta se queda con la portada.
function AtomoVideoPreview({ src, poster, className = '' }) {
  const [setNode, isSeen] = useInView('150px');

  if (!isSeen) return <span ref={setNode} className={`lazy-image-placeholder ${className}`.trim()} aria-hidden="true" />;
  if (isSlowConnection()) return <img className={className} src={poster} alt="" />;

  return (
    <video
      className={`video-preview ${className}`.trim()}
      src={`${src}#t=2`}
      poster={poster}
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export default AtomoVideoPreview;

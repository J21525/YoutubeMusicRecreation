import AtomoIcono from './generalIcon.jsx';
import AtomoLazyImage from './generalLazyImage.jsx';
import AtomoVideoPreview from './generalVideoPreview.jsx';
import '../Atoms/generalImage.css'

// tipos: album | cancion | video | mini | icono | grande | artista | artista-grande
// videoUrl: muestra un fotograma del video en lugar de la portada. hasVideo: marca la portada con un símbolo de video.
function AtomoImagen({ imagen, textoAlt, tipo = 'album', onClick, videoUrl = null, hasVideo = false }) {
  const isClickable = typeof onClick === 'function';
  const showPlay =
    tipo === 'video' || tipo === 'cancion' || tipo === 'mini' || (isClickable && tipo !== 'icono');

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(event);
    }
  };

  return (
    <div
      className={`espacio-imagen ${tipo}${isClickable ? ' clickable' : ''}`}
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={isClickable ? `Reproducir ${textoAlt}` : undefined}
    >
      {videoUrl ? (
        <AtomoVideoPreview src={videoUrl} poster={imagen} className="imagen" />
      ) : (
        <AtomoLazyImage src={imagen} alt={textoAlt} className="imagen" />
      )}
      {hasVideo && (
        <span className="video-badge" title="Tiene video musical" aria-label="Tiene video musical">
          <AtomoIcono nombre="video" tamano={16} />
        </span>
      )}
      {showPlay && (
        <span className="play">
          <AtomoIcono nombre="play" tamano={24} />
        </span>
      )}
    </div>
  );
}

export default AtomoImagen;

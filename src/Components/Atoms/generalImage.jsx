import AtomoIcono from './generalIcon.jsx';
import AtomoLazyImage from './generalLazyImage.jsx';
import '../Atoms/generalImage.css'

// tipos: album | cancion | video | mini | icono | grande | artista | artista-grande
function AtomoImagen({ imagen, textoAlt, tipo = 'album', onClick }) {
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
      <AtomoLazyImage src={imagen} alt={textoAlt} className="imagen" />
      {showPlay && (
        <span className="play">
          <AtomoIcono nombre="play" tamano={24} />
        </span>
      )}
    </div>
  );
}

export default AtomoImagen;

import '../Atoms/generalImage.css'

const PlayIcon = () => (
  <svg className="play" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

function AtomoImagen({ imagen, textoAlt, tipo = 'album', onClick }) {
  const isClickable = typeof onClick === 'function';
  const showPlay =
    tipo === 'video' || tipo === 'cancion' || tipo === 'mini' || (isClickable && tipo !== 'icono');

  return (
    <div
      className={`espacio-imagen ${tipo}${isClickable ? ' clickable' : ''}`}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
    >
      <img src={imagen} alt={textoAlt} className="imagen" />
      {showPlay && <PlayIcon />}
    </div>
  );
}

export default AtomoImagen;

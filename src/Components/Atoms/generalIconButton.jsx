import '../Atoms/generalIconButton.css';

function AtomoIconButton({ icono, etiqueta, onClick, activo = false }) {
  return (
    <button
      type="button"
      className={`btn-icono${activo ? ' activo' : ''}`}
      onClick={onClick}
      aria-label={etiqueta}
      title={etiqueta}
    >
      {icono}
    </button>
  );
}

export default AtomoIconButton;
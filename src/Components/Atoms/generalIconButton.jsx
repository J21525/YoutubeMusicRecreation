import AtomoIcono from './generalIcon.jsx';
import '../Atoms/generalIconButton.css';

// icono: nombre de un ícono de generalIcon.jsx (ej. "play")
function AtomoIconButton({ icono, etiqueta, onClick, activo = false, tamano = 22, grande = false, disabled = false, spinning = false }) {
  return (
    <button
      type="button"
      className={`btn-icono${activo ? ' activo' : ''}${grande ? ' grande' : ''}${spinning ? ' girando' : ''}`}
      onClick={onClick}
      aria-label={etiqueta}
      title={etiqueta}
      disabled={disabled}
    >
      <AtomoIcono nombre={icono} tamano={tamano} />
    </button>
  );
}

export default AtomoIconButton;

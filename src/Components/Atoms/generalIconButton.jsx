import AtomoIcono from './generalIcon.jsx';
import '../Atoms/generalIconButton.css';

// icono: nombre de un ícono de generalIcon.jsx (ej. "play")
// atajo: tecla de acceso rápido; al pasar el mouse se muestra "Nombre (atajo)"
function AtomoIconButton({ icono, etiqueta, atajo, onClick, activo = false, tamano = 22, grande = false, disabled = false, spinning = false }) {
  return (
    <button
      type="button"
      className={`btn-icono${activo ? ' activo' : ''}${grande ? ' grande' : ''}${spinning ? ' girando' : ''}`}
      onClick={onClick}
      aria-label={etiqueta}
      aria-keyshortcuts={atajo}
      data-tip={atajo ? `${etiqueta} (${atajo})` : etiqueta}
      disabled={disabled}
    >
      <AtomoIcono nombre={icono} tamano={tamano} />
    </button>
  );
}

export default AtomoIconButton;

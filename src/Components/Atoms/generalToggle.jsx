import './generalToggle.css';

// Interruptor de encendido/apagado accesible (role="switch")
function AtomoToggle({ checked, onChange, etiqueta }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={etiqueta}
      className={`toggle${checked ? ' activo' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-knob" />
    </button>
  );
}

export default AtomoToggle;

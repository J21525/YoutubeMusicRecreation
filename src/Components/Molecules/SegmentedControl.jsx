import '../Molecules/SegmentedControl.css';

// Grupo de botones donde solo uno está activo (tamaño de texto, densidad...)
function SegmentedControl({ options, value, onChange, etiqueta }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={etiqueta}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={`segmented-option${option.value === value ? ' activo' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default SegmentedControl;

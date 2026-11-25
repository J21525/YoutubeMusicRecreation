import '../Molecules/QuickPicker.css';

// Selector rápido: una cuadrícula de opciones (con nombre y descripción corta) donde solo una
// está activa. Sirve para elegir de un vistazo entre varias alternativas (tipo de visualizador,
// preajuste del ecualizador...).
// options: [{ value, label, description?, fontFamily? }]  (fontFamily muestra la opción con esa tipografía)
function QuickPicker({ options, value, onChange, etiqueta, compact = false }) {
  return (
    <div
      className={`quick-picker${compact ? ' compact' : ''}`}
      role="radiogroup"
      aria-label={etiqueta}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={`quick-picker-option${option.value === value ? ' activo' : ''}`}
          onClick={() => onChange(option.value)}
        >
          <span
            className="quick-picker-label"
            style={option.fontFamily ? { fontFamily: option.fontFamily } : undefined}
          >
            {option.label}
          </span>
          {option.description && (
            <span
              className="quick-picker-description"
              style={option.fontFamily ? { fontFamily: option.fontFamily } : undefined}
            >
              {option.description}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export default QuickPicker;

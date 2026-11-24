import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Molecules/ThemeOption.css';

// Muestra de una paleta predefinida: tres franjas de color y su nombre
function ThemeOption({ label, colors, isSelected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      className={`theme-option${isSelected ? ' activo' : ''}`}
      onClick={onSelect}
    >
      <span className="theme-swatch" aria-hidden="true">
        {colors.map((color) => (
          <span key={color} style={{ backgroundColor: color }} />
        ))}
        {isSelected && (
          <span className="theme-check">
            <AtomoIcono nombre="check" tamano={16} />
          </span>
        )}
      </span>
      <span className="theme-label">{label}</span>
    </button>
  );
}

export default ThemeOption;

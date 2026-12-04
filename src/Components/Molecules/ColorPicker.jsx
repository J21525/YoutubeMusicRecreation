import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Molecules/ColorPicker.css';

// Selector de color: "el de la paleta" + colores sugeridos + uno libre (selector del navegador)
function ColorPicker({ value, presets, onChange, themeLabel = 'Paleta' }) {
  const isCustom = value !== 'theme' && !presets.includes(value);

  return (
    <div className="color-picker" role="radiogroup" aria-label="Color">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'theme'}
        aria-label={themeLabel}
        title={themeLabel}
        className={`color-swatch color-swatch-theme${value === 'theme' ? ' is-selected' : ''}`}
        onClick={() => onChange('theme')}
      >
        <AtomoIcono nombre="refresh" tamano={16} />
      </button>

      {presets.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={color}
          title={color}
          className={`color-swatch${value === color ? ' is-selected' : ''}`}
          style={{ backgroundColor: color }}
          onClick={() => onChange(color)}
        />
      ))}

      <label className={`color-swatch color-swatch-custom${isCustom ? ' is-selected' : ''}`} title="Elegir otro color">
        <input
          type="color"
          value={isCustom ? value : '#3b82f6'}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Elegir otro color"
        />
      </label>
    </div>
  );
}

export default ColorPicker;

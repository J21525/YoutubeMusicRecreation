// Lista desplegable para opciones con muchos valores (tipografías, estilos...)
function ChoiceSelect({ options, value, onChange, etiqueta }) {
  return (
    <select
      className="choice-select"
      value={value}
      aria-label={etiqueta}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default ChoiceSelect;

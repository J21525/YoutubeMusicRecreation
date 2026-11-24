import './generalSelect.css';

// options: [{ value, label }]
function AtomoSelect({ options, value, onChange, etiqueta }) {
  return (
    <select
      className="select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={etiqueta}
      title={etiqueta}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default AtomoSelect;

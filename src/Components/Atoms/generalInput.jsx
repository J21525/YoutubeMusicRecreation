function AtomoInput({ placeholder = 'Escribir...', tipo = 'text', value, onChange }) {
  return (
    <input
      type={tipo}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="input-busqueda"
    />
  );
}

export default AtomoInput;

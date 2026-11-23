function AtomoInput({ placeholder = 'Escribir...', tipo = 'text', value, onChange, etiqueta }) {
  return (
    <input
      type={tipo}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="input-busqueda"
      aria-label={etiqueta ?? placeholder}
    />
  );
}

export default AtomoInput;

import '../Atoms/generalbutton.css';
function AtomoBoton({ texto, tipo = 'secundario', onClick, activo = false }) {
  if (tipo == 'primario') {
    return (
      <button className="btn-primario" onClick={onClick}>
        {texto}
      </button>
    );
  }
  if (tipo == 'barra') {
    return (
      <button type="button" className={`btn-barra ${activo ? 'activo' : ''}`} onClick={onClick} aria-pressed={activo}>
        {texto}
      </button>
    );
  }
  return (
    <button className="btn-secundario" onClick={onClick}>
      {texto}
    </button>
  );
}

export default AtomoBoton;

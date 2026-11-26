import AtomoIcono from './generalIcon.jsx';
import '../Atoms/generalbutton.css';

// icono (opcional): nombre de un ícono de generalIcon.jsx
function AtomoBoton({ texto, tipo = 'secundario', onClick, activo = false, icono, disabled = false, submit = false }) {
  const contenido = (
    <>
      {icono && <AtomoIcono nombre={icono} tamano={18} />}
      {texto}
    </>
  );

  if (tipo == 'primario') {
    return (
      <button type={submit ? 'submit' : 'button'} className="btn-primario" onClick={onClick} disabled={disabled}>
        {contenido}
      </button>
    );
  }
  if (tipo == 'barra') {
    return (
      <button type="button" className={`btn-barra ${activo ? 'activo' : ''}`} onClick={onClick} aria-pressed={activo}>
        {contenido}
      </button>
    );
  }
  return (
    <button type={submit ? 'submit' : 'button'} className="btn-secundario" onClick={onClick} disabled={disabled}>
      {contenido}
    </button>
  );
}

export default AtomoBoton;

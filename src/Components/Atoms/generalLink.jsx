import { Link } from 'react-router-dom';
import '../Atoms/generalLink.css';

// tipo "cancion": se dibuja como título (reusa el estilo de AtomoTexto)
// cualquier otro tipo: enlace dentro de una línea de texto
function AtomoEnlace({ texto, to, tipo = 'secundario', onClick }) {
  const link = (
    <Link to={to} className="enlace" onClick={onClick}>
      {texto}
    </Link>
  );
  if (tipo === 'cancion') return <h3 className="titulo-cancion">{link}</h3>;
  return link;
}

export default AtomoEnlace;

import { Link } from 'react-router-dom';
import '../Atoms/generalLink.css';

function AtomoEnlace({ texto, to, tipo = 'secundario' }) {
  const link = (
    <Link to={to} className="enlace">
      {texto}
    </Link>
  );
  if (tipo === 'cancion') return <h3 className="titulo-cancion">{link}</h3>;
  return link;
}

export default AtomoEnlace;
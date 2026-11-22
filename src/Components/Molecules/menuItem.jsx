import { Link } from 'react-router-dom';
import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/menuItem.css';

function ItemMenu({ icono, etiqueta, activo = false, to }) {
  const content = (
    <>
      <AtomoImagen imagen={icono} tipo="icono" />
      <AtomoTexto texto={etiqueta} tipo="menu" />
    </>
  );

  return (
    <li className={`item-menu ${activo ? 'activo' : ''}`}>
      {to ? <Link to={to} className="item-menu-link">{content}</Link> : content}
    </li>
  );
}

export default ItemMenu;
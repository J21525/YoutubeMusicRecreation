import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';

function ItemMenu({ icono, etiqueta, activo = false }) {
  return (
    <li className={`item-menu ${activo ? 'activo' : ''}`}>
      <AtomoImagen imagen={icono} tipo="icono" />
      <AtomoTexto texto={etiqueta} tipo="menu" />
    </li>
  );
}

export default ItemMenu;
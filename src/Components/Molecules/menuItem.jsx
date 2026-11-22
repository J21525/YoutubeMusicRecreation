import AtomoImagen from '../atoms/AtomoImagen.jsx';
import AtomoTexto from '../atoms/AtomoTexto.jsx';

export default function MoleculaItemMenu({ icono, etiqueta, activo = false }) {
  return (
    <li className={`item-menu ${activo ? 'activo' : ''}`}>
      <AtomoImagen src={icono} alt={etiqueta} formato="icono" />
      <AtomoTexto texto={etiqueta} tipo="menu" />
    </li>
  );
}
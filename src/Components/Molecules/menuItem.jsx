import { NavLink } from 'react-router-dom';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/menuItem.css';

// icono: nombre de un ícono de generalIcon.jsx
function ItemMenu({ icono, etiqueta, to, onNavigate }) {
  return (
    <li>
      <NavLink
        to={to}
        end={to === '/'}
        onClick={onNavigate}
        className={({ isActive }) => `item-menu${isActive ? ' activo' : ''}`}
      >
        <AtomoIcono nombre={icono} />
        <AtomoTexto texto={etiqueta} tipo="menu" />
      </NavLink>
    </li>
  );
}

export default ItemMenu;

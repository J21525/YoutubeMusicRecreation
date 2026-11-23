import { NavLink } from 'react-router-dom';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/PlaylistItem.css';

function PlaylistItem({ titulo, subtitulo, to, onNavigate }) {
  return (
    <li>
      <NavLink
        to={to}
        onClick={onNavigate}
        className={({ isActive }) => `playlist-item${isActive ? ' activo' : ''}`}
      >
        <AtomoTexto texto={titulo} tipo="menu" />
        <AtomoTexto texto={subtitulo} tipo="secundario" />
      </NavLink>
    </li>
  );
}

export default PlaylistItem;

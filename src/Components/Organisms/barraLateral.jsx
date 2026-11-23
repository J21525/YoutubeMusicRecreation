import { Link, useNavigate } from 'react-router-dom';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import ItemMenu from '../Molecules/menuItem.jsx';
import PlaylistItem from '../Molecules/PlaylistItem.jsx';
import { MENU_ITEMS } from '../../config/menuItems.js';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useLibrary } from '../../hooks/useLibrary.js';
import { getPlaylists } from '../../services/musicService.js';
import '../Organisms/barraLateral.css';

// isOpen: si está visible. onToggleSidebar: oculta/muestra. onNavigate: se llama al elegir un destino
function Sidebar({ estaLogueado = true, alCambiarSesion, isOpen = true, onToggleSidebar, onNavigate }) {
  const navigate = useNavigate();
  const { playlistsVersion } = useLibrary();
  const { data: playlists } = useRemoteData(getPlaylists, playlistsVersion);

  const visibleItems = MENU_ITEMS.filter((item) => estaLogueado || !item.requiresLogin);

  const handleNewPlaylist = () => {
    navigate('/playlists?new=1');
    onNavigate?.();
  };

  return (
    <aside className="sidebar-lateral" aria-label="Menú principal" inert={!isOpen}>
      <div className="sidebar-logo-contenedor">
        <AtomoIconButton icono="menu" etiqueta="Ocultar menú" onClick={onToggleSidebar} />
        <Link to="/" className="logo-yt-music" onClick={onNavigate}>
          <span className="texto-logo">Music</span>
        </Link>
      </div>

      <nav aria-label="Secciones">
        <ul className="lista-menu">
          {visibleItems.map((item) => (
            <ItemMenu
              key={item.id}
              icono={item.icon}
              etiqueta={item.label}
              to={item.to}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </nav>

      <hr className="sidebar-divisor" />

      {estaLogueado ? (
        <div className="sidebar-playlists-seccion">
          <AtomoBoton texto="Nueva lista" tipo="secundario" icono="plus" onClick={handleNewPlaylist} />
          <ul className="lista-playlists">
            {(playlists ?? []).map((playlist) => (
              <PlaylistItem
                key={playlist.id}
                titulo={playlist.name}
                subtitulo={`${playlist.songCount ?? 0} canciones`}
                to={`/playlist/${playlist.id}`}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      ) : (
        <div className="sidebar-sin-sesion">
          <p className="texto-invitado">Inicia sesión para ver tu biblioteca y tus listas de reproducción.</p>
          <AtomoBoton texto="Sign in" tipo="primario" onClick={alCambiarSesion} />
        </div>
      )}
    </aside>
  );
}

export default Sidebar;

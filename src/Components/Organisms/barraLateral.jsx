import ItemMenu from '../Molecules/menuItem.jsx';
import PlaylistItem from '../Molecules/PlaylistItem.jsx';
import AtomoBoton from '../Atoms/botton.jsx';

function barraLateral({ estaLogueado = true, alCambiarSesion }) {
  const opcionesMenu = [
    {
      id: 'inicio',
      etiqueta: 'Principal',
      activo: true,
      icono: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>",
    },
    {
      id: 'explorar',
      etiqueta: 'Explorar',
      activo: false,
      icono: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23aaaaaa'><path d='M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6 18l3.81-8.19L18 6l-3.81 8.19z'/></svg>",
    },
    {
      id: 'biblioteca',
      etiqueta: 'Biblioteca',
      activo: false,
      icono: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23aaaaaa'><path d='M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z'/></svg>",
    },
    {
      id: 'historial',
      etiqueta: 'Historial',
      activo: false,
      icono: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23aaaaaa'><path d='M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z'/></svg>",
    },
  ];

  const playlistsUsuario = [
    { id: 1, titulo: 'Música que te gustó', subtitulo: 'Lista creada automaticamente' },
    { id: 2, titulo: 'Proyectadas.flac', subtitulo: 'Josue Garcia' },
    { id: 3, titulo: 'Metal cumbiero', subtitulo: 'Marlon Palacios' },
  ];

  return (
    <aside className="sidebar-lateral">
      {/* bmrg menu + yt loho */}
      <div className="sidebar-logo-contenedor">
        <button className="btn-hamburguesa" aria-label="Menú">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
          </svg>
        </button>

        <div className="logo-yt-music">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <circle cx="12" cy="12" r="10" fill="#FF0000" />
            <circle cx="12" cy="12" r="6.5" fill="none" stroke="white" strokeWidth="1.2" />
            <polygon points="10,9 16,12 10,15" fill="white" />
          </svg>
          <span className="texto-logo">Music</span>
        </div>
      </div>

      {/* Navegación principal */}
      <nav>
        <ul className="lista-menu">
          {opcionesMenu.map((item) => (
            <ItemMenu
              key={item.id}
              icono={item.icono}
              etiqueta={item.etiqueta}
              activo={item.activo}
            />
          ))}
        </ul>
      </nav>

      <hr className="sidebar-divisor" />

      {/* Contenido condicional*/}
      {estaLogueado ? (
        <div className="sidebar-playlists-seccion">
          <AtomoBoton texto="+ Nueva playlist" tipo="secundario" />
          <ul className="lista-playlists">
            {playlistsUsuario.map((pl) => (
              <PlaylistItem key={pl.id} titulo={pl.titulo} subtitulo={pl.subtitulo} />
            ))}
          </ul>
        </div>
      ) : (
        <div className="sidebar-sin-sesion">
          <AtomoBoton texto="Sign in" tipo="secundario" onClick={alCambiarSesion} />
          <p className="texto-invitado">
            Inicia sesión para crear y compartir playlists, recibir recomendaciones personalizadas y más.
          </p>
        </div>
      )}
    </aside>
  );
}

export default barraLateral;

// Ítems del menú lateral. "Inicio" se ve siempre; el resto solo con la sesión iniciada.
export const MENU_ITEMS = [
  { id: 'home', label: 'Inicio', to: '/', icon: 'home', requiresLogin: false },
  { id: 'favorites', label: 'Favoritos', to: '/favorites', icon: 'heart', requiresLogin: true },
  { id: 'albums', label: 'Álbumes', to: '/albums', icon: 'album', requiresLogin: true },
  { id: 'tracks', label: 'Pistas', to: '/tracks', icon: 'music-note', requiresLogin: true },
  { id: 'artists', label: 'Artistas', to: '/artists', icon: 'artist', requiresLogin: true },
  { id: 'genres', label: 'Géneros', to: '/genres', icon: 'genre', requiresLogin: true },
  { id: 'playlists', label: 'Listas de reproducción', to: '/playlists', icon: 'playlist', requiresLogin: true },
];

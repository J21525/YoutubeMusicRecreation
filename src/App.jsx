import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import PlayerBar from './Components/Organisms/PlayerBar.jsx';
import SidePanel from './Components/Organisms/SidePanel.jsx';
import NowPlayingScreen from './Components/Organisms/NowPlayingScreen.jsx';
import SettingsDialog from './Components/Organisms/SettingsDialog.jsx';
import HomePage from './pages/HomePage.jsx';
import AlbumPage from './pages/AlbumPage.jsx';
import AlbumsPage from './pages/AlbumsPage.jsx';
import ArtistPage from './pages/ArtistPage.jsx';
import ArtistsPage from './pages/ArtistsPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import GenrePage from './pages/GenrePage.jsx';
import GenresPage from './pages/GenresPage.jsx';
import PlaylistPage from './pages/PlaylistPage.jsx';
import PlaylistsPage from './pages/PlaylistsPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import MiniVideo from './Components/Organisms/MiniVideo.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import TracksPage from './pages/TracksPage.jsx';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import './layout.css';
import './pages/pages.css';

// La cuadrícula de la app (ver layout.css): barra lateral | contenido | panel, y la barra de
// reproducción como pie permanente. La pantalla de reproducción cubre solo la fila de arriba.
function App() {
  // En pantallas grandes la barra lateral empieza visible; en pequeñas, oculta
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [isSidebarOpen, setIsSidebarOpen] = useState(isDesktop);
  const [wasDesktop, setWasDesktop] = useState(isDesktop);
  if (wasDesktop !== isDesktop) {
    // Al cruzar el punto de quiebre (por ejemplo, al girar la tablet) reiniciamos el estado
    setWasDesktop(isDesktop);
    setIsSidebarOpen(isDesktop);
  }

  const toggleSidebar = () => setIsSidebarOpen((open) => !open);
  // En pantallas pequeñas el panel se cierra al elegir un destino
  const handleNavigate = () => {
    if (!isDesktop) setIsSidebarOpen(false);
  };

  return (
    <div className={`layout-app ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar isOpen={isSidebarOpen} onToggleSidebar={toggleSidebar} onNavigate={handleNavigate} />
      <div className="sidebar-backdrop" onClick={toggleSidebar} aria-hidden="true" />

      <div className="contenedor-derecho">
        <Navbar isSidebarOpen={isSidebarOpen} onToggleSidebar={toggleSidebar} />

        <main className="contenido-principal">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/albums" element={<AlbumsPage />} />
            <Route path="/album/:albumId" element={<AlbumPage />} />
            <Route path="/tracks" element={<TracksPage />} />
            <Route path="/artists" element={<ArtistsPage />} />
            <Route path="/artist/:artistId" element={<ArtistPage />} />
            <Route path="/genres" element={<GenresPage />} />
            <Route path="/genre/:genreName" element={<GenrePage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlist/:playlistId" element={<PlaylistPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/library" element={<LibraryPage />} />
          </Routes>
        </main>
      </div>

      <SidePanel />
      <NowPlayingScreen />
      <MiniVideo />
      <PlayerBar />
      <SettingsDialog />
    </div>
  );
}

export default App;

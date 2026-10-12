import { lazy, Suspense, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import PlayerBar from './Components/Organisms/PlayerBar.jsx';
import SidePanel from './Components/Organisms/SidePanel.jsx';
import HomePage from './pages/HomePage.jsx';
import { useShortcuts } from './hooks/useShortcuts.js';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import StatsSkeleton from './Components/Molecules/StatsSkeleton.jsx';
import './layout.css';
import './pages/pages.css';

// Carga diferida: cada pantalla pesada se descarga solo cuando se necesita, así la app arranca más rápido
const AlbumPage = lazy(() => import('./pages/AlbumPage.jsx'));
const AlbumsPage = lazy(() => import('./pages/AlbumsPage.jsx'));
const ArtistPage = lazy(() => import('./pages/ArtistPage.jsx'));
const ArtistsPage = lazy(() => import('./pages/ArtistsPage.jsx'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage.jsx'));
const GenrePage = lazy(() => import('./pages/GenrePage.jsx'));
const GenresPage = lazy(() => import('./pages/GenresPage.jsx'));
const PlaylistPage = lazy(() => import('./pages/PlaylistPage.jsx'));
const PlaylistsPage = lazy(() => import('./pages/PlaylistsPage.jsx'));
const SearchPage = lazy(() => import('./pages/SearchPage.jsx'));
const StatsPage = lazy(() => import('./pages/StatsPage.jsx'));
const LibraryPage = lazy(() => import('./pages/LibraryPage.jsx'));
const TracksPage = lazy(() => import('./pages/TracksPage.jsx'));
const NowPlayingScreen = lazy(() => import('./Components/Organisms/NowPlayingScreen.jsx'));
const SettingsDialog = lazy(() => import('./Components/Organisms/SettingsDialog.jsx'));
const MiniVideo = lazy(() => import('./Components/Organisms/MiniVideo.jsx'));

// La cuadrícula de la app (ver layout.css): barra lateral | contenido | panel, y la barra de
// reproducción como pie permanente. La pantalla de reproducción cubre solo la fila de arriba.
function App() {
  useShortcuts(); // atajos de teclado de la reproducción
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
          <Suspense fallback={<StatsSkeleton />}>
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
          </Suspense>
        </main>
      </div>

      <SidePanel />
      <Suspense fallback={null}>
        <NowPlayingScreen />
        <MiniVideo />
      </Suspense>
      <PlayerBar />
      <Suspense fallback={null}>
        <SettingsDialog />
      </Suspense>
    </div>
  );
}

export default App;

import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import PlayerBar from './Components/Organisms/PlayerBar.jsx';
import HomePage from './pages/HomePage.jsx';
import AlbumPage from './pages/AlbumPage.jsx';
import ArtistPage from './pages/ArtistPage.jsx';

function App() {
  const [estaLogueado, setEstaLogueado] = useState(true);
  const manejarSesion = () => setEstaLogueado(!estaLogueado);

  return (
    <div className="layout-app">
      <Sidebar estaLogueado={estaLogueado} alCambiarSesion={manejarSesion} />

      <div className="contenedor-derecho">
        <Navbar
          estaLogueado={estaLogueado}
          alCambiarSesion={manejarSesion}
          fotoPerfil="/images/cf.jpg"
        />

        <main className="contenido-principal">
          <Routes>
            <Route path="/" element={<HomePage estaLogueado={estaLogueado} />} />
            <Route path="/album/:albumId" element={<AlbumPage />} />
            <Route path="/artist/:artistId" element={<ArtistPage />} />
          </Routes>
        </main>
      </div>

      <PlayerBar />
    </div>
  );
}

export default App;
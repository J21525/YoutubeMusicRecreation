import { useState } from 'react';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import BarraGeneros from './Components/Molecules/GenresBar.jsx';
import HomeSection from './pages/HomeSection.jsx';
import { HOME_SECTIONS } from './config/homeSections.js';
import PlayerBar from './Components/Organisms/PlayerBar.jsx';
import { usePlayerQueue } from './hooks/usePlayerQueue.js';

function App() {
  const [estaLogueado, setEstaLogueado] = useState(true);
  const manejarSesion = () => setEstaLogueado(!estaLogueado);
  const { currentTrack, playItem, playNext, playPrevious } = usePlayerQueue();

  const visibleSections = HOME_SECTIONS.filter(
    (section) => estaLogueado || !section.requiresLogin
  );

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
          <BarraGeneros alSeleccionar={(activo) => console.log('Chip activo:', activo)} />
          <div className="lista-secciones">
            {visibleSections.map((section) => (
              <HomeSection
                key={section.id}
                title={section.title}
                fetchData={section.fetchData}
                mapper={section.mapper}
                onPlayItem={playItem}
              />
              ))}
          </div>
        </main>
      </div>
      <PlayerBar track={currentTrack} onNext={playNext} onPrevious={playPrevious} />
    </div>
  );
}

export default App;
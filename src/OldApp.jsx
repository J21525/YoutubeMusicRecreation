import { useState } from 'react';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import CarruselMusica from './Components/Organisms/MusicCarrusel.jsx';
import SelecionRapidaOrganismo from './Components/Organisms/selecionRapidaOrganismo.jsx';
import BarraGeneros from './Components/Molecules/GenresBar.jsx';
import {volverAEscuchar, videosMusicales, playlistsDestacadas, nuevosLanzamientos, seleccionRapida} from './Values.jsx';
import { useMusicList } from './hooks/userMusicList.js';
import { getAlbumList, getRandomSongs } from './services/musicService.js';
import { mapAlbumToCard, mapSongToCard } from './utils/mappers.js';

// Obtenemos ciertos objetos para luego imprimirlos
const fetchRecentAlbums = () => getAlbumList('recent');
const fetchNewestAlbums = () => getAlbumList('newest');
const fetchQuickPicks = () => getRandomSongs(12);

function App() {
  const [estaLogueado, setEstaLogueado] = useState(true);
  const manejarSesion = () => {
    setEstaLogueado(!estaLogueado);
  };

  // En cada carga generará nuevos elementos
  const recentAlbums = useMusicList(fetchRecentAlbums, mapAlbumToCard);
  const newestAlbums = useMusicList(fetchNewestAlbums, mapAlbumToCard);
  const quickPicks = useMusicList(fetchQuickPicks, mapSongToCard);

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
            {estaLogueado && (
              <>
                <CarruselMusica tituloSeccion="Volver a escuchar" canciones={recentAlbums.items} />
                <CarruselMusica tituloSeccion="Videos Musicales Para ti" canciones={newestAlbums.items} />
                <CarruselMusica tituloSeccion="Playlist destacadas para ti" canciones={quickPicks.items} />
              </>
            )}
            <CarruselMusica tituloSeccion="Nuevos lanzamientos" canciones={nuevosLanzamientos} />
            <SelecionRapidaOrganismo tituloSeccion="Selección rápida" canciones={seleccionRapida} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

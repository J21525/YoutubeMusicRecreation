import { useState } from 'react';
import './App.css';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import CarruselMusica from './Components/Organisms/MusicCarrusel.jsx';
import SelecionRapidaOrganismo from './Components/Organisms/selecionRapidaOrganismo.jsx';

function App() {
  const [estaLogueado, setEstaLogueado] = useState(true);

  const volverAEscuchar = [
    {
      id: 1,
      tipo: 'cancion',
      titulo: 'George Harrison - Sat Singing [Rare Unreleased Track]',
      subtitulo: 'Joshs Music Library • 45 K vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYhHImb5N1sHhWPcquSzK4i_FeknE3nb75n_84WCN1dA&s=10',
    },
    {
      id: 2,
      tipo: 'video',
      titulo: 'Run Of The Mill (Take 36)',
      subtitulo: 'George Harrison • 819 K vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvbwdVaGyJ2V0zgNvM2OxWTxWw6kKUmQ9-d83OAEml0g&s=10',
    },
    {
      id: 3,
      tipo: 'album',
      titulo: 'Anthology Highlights',
      subtitulo: 'Álbum • The Beatles',
      portada: 'https://i.scdn.co/image/ab67616d0000b2736c57d498db54528e34521e79',
    },
    {
      id: 4,
      tipo: 'video',
      titulo: 'Alors on danse (Radio Edit)',
      subtitulo: 'Stromae • 266 M de vistas',
      portada: 'https://placehold.co/300x169/222222/ffffff?text=Stromae',
    },
    {
      id: 5,
      tipo: 'cancion',
      titulo: 'I Really Wanna',
      subtitulo: 'Canción • Mammoth',
      portada: 'https://placehold.co/160x160/e6d635/000000?text=Mammoth',
    },
    { id: 6,
      tipo: 'album',
      titulo: 'Left For Good',
      subtitulo: 'EP • Bad Omens',
      portada: 'https://placehold.co/160x160/1a2a2a/ffffff?text=Bad+Omens'
    },
    { id: 7, 
      tipo: 'video', 
      titulo: 'Worthy',
      subtitulo: 'The Home Team • 2.6 M de vistas',
      portada: 'https://placehold.co/300x169/6b4a2f/ffffff?text=Worthy'
    },
    { id: 8,
      tipo: 'cancion',
      titulo: 'Pump It',
      subtitulo: 'Electric Callboy • 54 M reproducciones',
      portada: 'https://placehold.co/160x160/333333/ffffff?text=Pump+It' },
    { id: 9, 
      tipo: 'album', 
      titulo: 'Synchronicity (Remastered 2003)',
      subtitulo: 'Álbum • The Police',
      portada: 'https://placehold.co/160x160/2b5a8a/ffffff?text=The+Police' },
  ];

  const manejarSesion = () => {
    setEstaLogueado(!estaLogueado);
  };
 return (
    <div className="layout-app">
      <Sidebar estaLogueado={estaLogueado} alCambiarSesion={manejarSesion} />

      <div className="contenedor-derecho">
        <Navbar
          estaLogueado={estaLogueado}
          alCambiarSesion={manejarSesion}
          fotoPerfil="https://placehold.co/100x100/333333/ffffff?text=U"
        />

        <main className="contenido-principal">
          <div className="lista-secciones">
            {estaLogueado && (
              <>
                <CarruselMusica tituloSeccion="Volver a escuchar" canciones={volverAEscuchar} />
                <CarruselMusica tituloSeccion="Programas para ti" canciones={volverAEscuchar} />
              </>
            )}

            {/* lo publico */}
            <SelecionRapidaOrganismo tituloSeccion="Selección rápida" canciones={volverAEscuchar} />
            <CarruselMusica tituloSeccion="Videos Musicales Para ti" canciones={volverAEscuchar} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

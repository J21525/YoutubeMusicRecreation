import { useState } from 'react';
import './App.css';
import Sidebar from './Components/Organisms/barraLateral.jsx';
import Navbar from './Components/Organisms/Navbar.jsx';
import CarruselMusica from './Components/Organisms/MusicCarrusel.jsx';
import SelecionRapidaOrganismo from './Components/Organisms/selecionRapidaOrganismo.jsx';
import BarraGeneros from './Components/Molecules/GenresBar.jsx';

function App() {
  const [estaLogueado, setEstaLogueado] = useState(true);

  const volverAEscuchar = [
    {
      id: 1,
      tipo: 'video',
      titulo: 'George Harrison - Sat Singing [Rare Unreleased Track]',
      subtitulo: 'Joshs Music Library - 45 K vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYhHImb5N1sHhWPcquSzK4i_FeknE3nb75n_84WCN1dA&s=10',
    },
    {
      id: 2,
      tipo: 'video',
      titulo: 'Run Of The Mill (Take 36)',
      subtitulo: 'George Harrison - 819 K vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvbwdVaGyJ2V0zgNvM2OxWTxWw6kKUmQ9-d83OAEml0g&s=10',
    },
    {
      id: 3,
      tipo: 'album',
      titulo: 'Anthology Highlights',
      subtitulo: 'Álbum - The Beatles',
      portada: 'https://i.scdn.co/image/ab67616d0000b2736c57d498db54528e34521e79',
    },
    {
      id: 4,
      tipo: 'cancion',
      titulo: 'Sour Milk Sea',
      subtitulo: 'Canción - Jackie Lomax',
      portada: 'https://upload.wikimedia.org/wikipedia/en/5/51/Lomax_IsThisWhatYouWant%3F_cover.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original',
    },
    {
      id: 5,
      tipo: 'album',
      titulo: 'Mr Bad Guy (Special Edition)',
      subtitulo: 'Álbum - Freddy Mercucy',
      portada: 'https://cdn-images.dzcdn.net/images/cover/75dee5b57d0cdfb66778a18dcd3335ee/0x1900-000000-80-0-0.jpg',
    },
    { id: 6,
      tipo: 'album',
      titulo: 'Red Rose Speedway',
      subtitulo: 'Album - PaulMcCartney & Wasings',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdskpYNTXdZKivhuXmQP0OQERIMailrA_dqWthKklRJQ&s=10'
    },
    { id: 7, 
      tipo: 'video', 
      titulo: 'Blow Away',
      subtitulo: 'George Harrison - 2.9 M de vistas',
      portada: 'https://i.ytimg.com/vi/nNetfJQ9HAs/mqdefault.jpg'
    },
    { id: 8,
      tipo: 'album',
      titulo: 'Proyectadas.flac',
      subtitulo: 'Josué García - 333 pistas',
      portada: 'https://i.pinimg.com/236x/a9/47/47/a94747d6fb24f9f29815f2c3a06864c6.jpg' },
    { id: 9, 
      tipo: 'album', 
      titulo: 'Metal Cumbiero',
      subtitulo: 'Marlon Palacios - 52 pistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQULs4bXf7Z_0Osu253yIanlnDVRqkzFsSM8Qy1kdME0AMOa_58TUH88HK_&s=10' },
  ];

  const seleccionRapida  = [
    {
    id: 10,
    tipo: 'cancion',
    titulo: 'While My Guitar Gently Weeps (Live from Madison Square Garden)',
    subtitulo: 'George Harrison - 4.4 M reproducciones - Let It Roll - Songs of George Harrison',
    portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrFlGcp2igDpcuFMosFLzZCvaVFtvraTydASemIaex9yJ4NDFQ2sL4Oz8&s=10',
    },
    {
      id: 11,
      tipo: 'cancion',
      titulo: 'Oh My',
      subtitulo: 'Mellowdrone - 666 K reproducciones - Box',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoqlWt168Iy_zE0k5n2UqYxfZOgeHFzKJxRrTYnsXpAw&s=10',
    },
    {
      id: 12,
      tipo: 'cancion',
      titulo: 'Queenie Eye',
      subtitulo: 'Paul McCartney - 14 M reproducciones - NEW',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPkpqRtQ0SzeHJEMRtQCIFQfxN05muekPpoeeSgGrZuQfKd1X_izuN6jo&s=10',
    },
    {
      id: 13,
      tipo: 'cancion',
      titulo: 'Bohemian Like You',
      subtitulo: 'The Dandy Warhols - 48 M reproducciones - Thirteen Tales From Urban Bohemia',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXbsWJ0BX3asTiYAuM_n2WXdeDlJj5NEo5kl0FynvxsrpikL06qqVomhhr&s=10',
    },
    {
      id: 14,
      tipo: 'cancion',
      titulo: "Lookin' Out",
      subtitulo: 'Mobile - 1.2 M reproducciones - Tomorrow Starts Today',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5KBR_JWIkS9KXmcarnS1QcTntXzI6mgm1IT1WwSgPfvGorD50bY-hZ7Ap&s=10',
    },
    {
      id: 15,
      tipo: 'cancion',
      titulo: 'Your Mother Should Know (Remastered 2009)',
      subtitulo: 'The Beatles - 29 M reproducciones - Magical Mystery Tour (Remastered)',
      portada: 'https://upload.wikimedia.org/wikipedia/en/e/e8/MagicalMysteryTourDoubleEPcover.jpg',
    },
    {
      id: 16,
      tipo: 'cancion',
      titulo: 'Baby Blue',
      subtitulo: 'Badfinger - 43 M reproducciones - Straight Up (Remastered 2010)',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUiWuA-ObmvaWh578Rc0rT6fESBd1n2_9aOeWU9nqxdQD3AWrMT_tJOEQn&s=10',
    },
    {
      id: 17,
      tipo: 'cancion',
      titulo: 'Deepest Red',
      subtitulo: 'Ralph Myerz And The Jack Herren Band - Sharp Knives & Loaded Guns',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxEHJO9e28q3LNAwa-QxzaXCTKe1G0H8OI7y5wdBMY5PfdivUZt1p-jUc&s=10',
    },
    {
      id: 18,
      tipo: 'cancion',
      titulo: "I'll See You in My Dreams",
      subtitulo: 'Joe Brown - Concert for George',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3awjahfXm8rANlnJn1ErKfqCtgpoAfAhfleZB7vOh-w&s=10',
    },
    {
      id: 19,
      tipo: 'cancion',
      titulo: 'Tive Razão',
      subtitulo: 'Seu Jorge - Cru',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_arCYBPQM00vMgdhaih3mQSrBkXdLAbUGCMRA8Dz_8nLDjbEdUVoVmw2E&s=10',
    },
    {
      id: 20,
      tipo: 'cancion',
      titulo: 'De Noche en la Ciudad',
      subtitulo: 'Aleks Syntek - De Noche en la Ciudad',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrm6DkSAvcm76SI3TP53emXLeqyxfZjy2x2jaFUbX_GCBAbMLsmvX8teo&s=10',
    },
    {
      id: 21,
      tipo: 'cancion',
      titulo: 'Flower In A Hurricane',
      subtitulo: 'Justice - Grand Theft Auto VI: Original Score',
      portada: 'https://i.scdn.co/image/ab67616d0000b273a96c20c2d693448d0c9304cd',
    },
  ];

  const playlistsDestacadas = [
    {
      id: 22,
      tipo: 'playlist',
      titulo: 'Presenting George Harrison',
      subtitulo: 'George Harrison, The Beatles, Neil Young, Bob Dylan',
      portada: 'https://yt3.googleusercontent.com/cLQi7_6jjWH7wO7Tlvxm6Pz82wN4c9HSEM7Ot8tU74Xs7t-2j7I6oy7yCPtbUJ5ngYhHTVU-Hxm2oQ=w544-h544-l90-rj',
    },
    {
      id: 23,
      tipo: 'playlist',
      titulo: 'Electric Blues',
      subtitulo: 'Magic Slim, Magic Sam, Ten Years After, Muddy Waters',
      portada: 'https://yt3.googleusercontent.com/Y7sEOopi0vVyWjJaPdHZHGU0fSribhLIwikQXeoJ4h0PSk81dEhmrFGiTxUwl-4lY2FN5I__-TuP-q0=w544-h544-l90-rj',
    },
    {
      id: 24,
      tipo: 'playlist',
      titulo: 'Presenting Paul McCartney',
      subtitulo: 'Paul McCartney, Wings, Linda McCartney, Michael Jackson',
      portada: 'https://yt3.googleusercontent.com/ZtaTvxI7RhuoIdEVs670r5_IqOHk-DJCaoRgHDz9MBBVtgWfrhdraUq6YT5zmHf9bzFTNCqhWQfpJkvv=w544-h544-l90-rj',
    },
    {
      id: 25,
      tipo: 'playlist',
      titulo: 'Mujeres icónicas de los 60',
      subtitulo: 'The Ronettes, Aretha Franklin, Judy Henske, Joni Mitchell',
      portada: 'https://yt3.googleusercontent.com/HqJF4_P5gYexFwJO3btPQA-bSrqATMY_PttnGzKVI0zORzLWGtJmfktgCNM88MY8kNLxhCi5FnxPjYg=w544-h544-l90-rj',
    },
    {
      id: 26,
      tipo: 'playlist',
      titulo: 'Esenciales Indostánicos',
      subtitulo: 'Ravi Shankar, Ustad Bismillah Khan, Kishori Amonkar',
      portada: 'https://yt3.googleusercontent.com/oYCYAACXaIjtSt6HJ9grvgqRcudS6y2Yk6rv6u4ey6AC2VWEhdgPeZMmrKM66AuShIkMa98G5TUthmY=w226-h226-l90-rj',
    },
    {
      id: 27,
      tipo: 'playlist',
      titulo: 'Presenting Jorge Ben Jor',
      subtitulo: 'Jorge Ben Jor, Roberta Sá, Zeca Pagodinho',
      portada: 'https://yt3.googleusercontent.com/SFG3brj6kTODoopcH2U_FMf4QY66viKO1kHvqIYq9ZBCnNGWHDcsTWwA4gCvES76mJBnQqm3xCVY_7M=w544-h544-l90-rj',
    },
    {
      id: 28,
      tipo: 'playlist',
      titulo: 'Doo-Wop',
      subtitulo: 'The Dubs, Frankie Lymon & The Teenagers, The Mello-Kings',
      portada: 'https://yt3.googleusercontent.com/InD9byiVZFsqq2XVlvYHy9SoKBnSF45JynNMhK6k3ePUjfiPCiGX7IsTfV7M9-8Md4gnH-mdVAzs96k=w544-h544-l90-rj',
    },
    {
      id: 8,
      tipo: 'playlist',
      titulo: 'Soul Brasileña',
      subtitulo: 'Tim Maia, Sandra Sá, Cassiano, Wilson Simonal',
      portada: 'https://i.redd.it/3antzk0x7aif1.jpeg',
    },
    {
      id: 29,
      tipo: 'playlist',
      titulo: 'Presentando a Bunbury',
      subtitulo: 'Enrique Bunbury, Arde Bogotá, Mon Laferte, Zoe',
      portada: 'https://yt3.googleusercontent.com/KbpLGWVF7765F0BH7l2A6vUPTv5v7S_nBWuNFIu3o2WLGn-8035Ab50tKeaToPkQtMW7NaW1VjGLVQ=w544-h544-l90-rj',
    },
    {
      id: 30,
      tipo: 'playlist',
      titulo: 'Presenting Simply Red',
      subtitulo: 'Simply Red',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIVR_GXDgQjGthnxL49iZDR0XTXNRiftQiCG_4hV_aQA&s',
    },
  ];

  const videosMusicales = [
    {
      id: 31,
      tipo: 'video',
      titulo: 'Crackerbox Palace',
      subtitulo: 'George Harrison • 5.9 M de vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2D52AzKPQd77XxeO2IlGd1hARCnol1oXuAPODB26z-g&s=10',
    },
    {
      id: 32,
      tipo: 'video',
      titulo: 'Move Your Feet',
      subtitulo: 'Junior Senior • 94 M de vistas',
      portada: 'https://i.ytimg.com/vi/SPlQpGeTbIE/hqdefault.jpg',
    },
    {
      id: 33,
      tipo: 'video',
      titulo: 'Rise Up',
      subtitulo: 'Yves Larock • 268 M de vistas',
      portada: 'https://i.ytimg.com/vi/zoMYU_nOGNg/hqdefault.jpg',
    },
    {
      id: 34,
      tipo: 'video',
      titulo: 'Misery Business',
      subtitulo: 'Paramore • 330 M de vistas',
      portada: 'https://i.ytimg.com/vi/aCyGvGEtOwc/hqdefault.jpg',
    },
    {
      id: 35,
      tipo: 'video',
      titulo: 'The Man Who Sold The World (MTV Unplugged)',
      subtitulo: 'Nirvana • 682 M de vistas',
      portada: 'https://i.ytimg.com/vi/fregObNcHC8/hqdefault.jpg',
    },
    {
      id: 36,
      tipo: 'video',
      titulo: 'Give Me Love (Give Me Peace On Earth) (Live)',
      subtitulo: 'Jeff Lynne • 11 M de vistas',
      portada: 'https://i.ytimg.com/vi/o_gOpk0KhUY/maxresdefault.jpg',
    },
    {
      id: 37,
      tipo: 'video',
      titulo: 'Destination Calabria (con Crystal Waters)',
      subtitulo: 'Alex Gaudino • 323 M de vistas',
      portada: 'https://i.ytimg.com/vi/APtj3EvhfWA/hqdefault.jpg',
    },
    {
      id: 38,
      tipo: 'video',
      titulo: 'Something (Live)',
      subtitulo: 'George Harrison • 48 M de vistas',
      portada: 'https://i.ytimg.com/vi/UelDrZ1aFeY/hqdefault.jpg',
    },
    {
      id: 39,
      tipo: 'video',
      titulo: 'De Música Ligera (En Vivo)',
      subtitulo: 'Soda Stereo • 369 M de vistas',
      portada: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9B0dDicFhZgvGSLaLl8Y4un5W_sg_wlkBxuDy-633nA&s=10',
    },
    {
      id: 40,
      tipo: 'video',
      titulo: 'While My Guitar Gently Weeps (Taken from Concert For George)',
      subtitulo: 'George Harrison • 99 M de vistas',
      portada: 'https://i.ytimg.com/vi/CrTMc2i6Lzc/hqdefault.jpg',
    },
  ];

  const nuevosLanzamientos = [
    {
      id: 41,
      tipo: 'cancion',
      titulo: 'Black Night (con Simon Phillips)',
      subtitulo: 'Sencillo • Bernie Shaw, Rick Wakeman, Bob Daisley, Mick Box',
      portada: 'https://yt3.googleusercontent.com/pUoAgwjXKacJKtWlKgeIlTbchW0WQDmc0dqrNw6qvvvyoL_X97fpR63zGj9OyXz3OkZYLX7xLMiBZKk=w544-h544-l90-rj',
    },
    {
      id: 42,
      tipo: 'album',
      titulo: 'Live in Mexico City',
      subtitulo: 'Álbum • Rammstein',
      portada: 'https://shop.rammstein.de/img/katalog/3230/600/20260922-141100_artcard.jpg',
    },
    {
      id: 43,
      tipo: 'cancion',
      titulo: 'Miau Miau No. 4 (con Tom Rothrock)',
      subtitulo: 'Sencillo • Plastilina Mosh',
      portada: 'https://i.scdn.co/image/ab67616d00001e026280c656cfa98659acb34b58',
    },
    {
      id: 44,
      tipo: 'cancion',
      titulo: 'Echame A Mi La Culpa',
      subtitulo: 'Sencillo • Sergio Mendivil Y Sus Huellas',
      portada: 'https://i.audiomack.com/sergio-mendivil-y-sus-huellas/097552173e.webp',
    },
    {
      id: 45,
      tipo: 'album',
      titulo: 'The Best Of A Flock Of Seagulls',
      subtitulo: 'Álbum • A Flock of Seagulls',
      portada: 'https://i.scdn.co/image/ab67616d0000b273f25345e400eb77c2d49f8558',
    },
    {
      id: 46,
      tipo: 'cancion',
      titulo: 'Bells of Midnight',
      subtitulo: 'Sencillo • The Cat Empire',
      portada: 'https://cdn-images.dzcdn.net/images/cover/4be51a0725f3364dd167ae38871c13b5/0x1900-000000-80-0-0.jpg',
    },
    {
      id: 47,
      tipo: 'album',
      titulo: 'The Road To Escondido: Enhanced Edition',
      subtitulo: 'Álbum • Eric Clapton y JJ Cale',
      portada: 'https://i.ytimg.com/vi/VU091mJm2Es/hqdefault.jpg',
    },
    {
      id: 48,
      tipo: 'cancion',
      titulo: 'Feliz Navidad A Mi Tierra (Merengue)',
      subtitulo: 'Sencillo • Los Toros Band',
      portada: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/95/9a/ea/959aea83-e4a1-cb9d-c27e-2f74b5d91c0b/711641212805.jpg/1240x1240bb.webp',
    },
    {
      id: 49,
      tipo: 'album',
      titulo: 'Éxitos En Vivo, Vol. 1',
      subtitulo: 'Álbum • Kiko Rodriguez',
      portada: 'https://cdn-images.dzcdn.net/images/cover/dbe738eee256db0906ce3c1a49228b2e/0x1900-000000-80-0-0.jpg',
    },
    {
      id: 50,
      tipo: 'album',
      titulo: 'Y Sigue la Balacera (Remastered 2026)',
      subtitulo: 'Álbum • Chalino Sánchez',
      portada: 'https://99-records.com/wp-content/uploads/2026/11/cover_manual_attCSRL47TzO3nbya.png',
    },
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
          fotoPerfil="/images/cf.jpg"
        />

        <main className="contenido-principal">
          <BarraGeneros alSeleccionar={(activo) => console.log('Chip activo:', activo)} />
          <div className="lista-secciones">
            {estaLogueado && (
              <>
                <CarruselMusica tituloSeccion="Volver a escuchar" canciones={volverAEscuchar} />
                <CarruselMusica tituloSeccion="Videos Musicales Para ti" canciones={videosMusicales} />
                <CarruselMusica tituloSeccion="Playlist destacadas para ti" canciones={playlistsDestacadas} />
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

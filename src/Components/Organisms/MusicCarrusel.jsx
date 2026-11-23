import { useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import TarjetaCancion from '../Molecules/songCard.jsx';
import '../Organisms/MusicCarrusel.css';

function CarruselMusica({ tituloSeccion, canciones, onPlayItem }) {
  const pistaRef = useRef(null);

  const desplazar = (direccion) => {
    if (pistaRef.current) {
      const distancia = direccion == 'izquierda' ? -450 : 450;
      pistaRef.current.scrollBy({ left: distancia, behavior: 'smooth' });
    }
  };

  return (
    <section className="seccion-carrusel">
      <div className="carrusel-header">
        <AtomoTexto texto={tituloSeccion} tipo="seccion" />
        <div className="carrusel-controles">
          <button
            type="button"
            className="btn-carrusel"
            onClick={() => desplazar('izquierda')}
            aria-label="Anterior"
          >
            <AtomoIcono nombre="chevron-left" tamano={20} />
          </button>
          <button
            type="button"
            className="btn-carrusel"
            onClick={() => desplazar('derecha')}
            aria-label="Siguiente"
          >
            <AtomoIcono nombre="chevron-right" tamano={20} />
          </button>
        </div>
      </div>

      <div className="carrusel-pista" ref={pistaRef}>
        {canciones.map((item) => (
          <TarjetaCancion
            key={item.id}
            portada={item.portada}
            titulo={item.titulo}
            subtitulo={item.subtitulo}
            tipo={item.tipo}
            onPlay={() => onPlayItem?.(item, canciones)}
            titleTo={item.titleTo}
            artist={item.artist}
            subtitlePrefix={item.subtitlePrefix}
            subtitleSuffix={item.subtitleSuffix}
          />
        ))}
      </div>
    </section>
  );
}

export default CarruselMusica;

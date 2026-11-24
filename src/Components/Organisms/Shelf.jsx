import { useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Organisms/MusicCarrusel.css';

// Estante horizontal con título, botones de desplazamiento y un espacio para acciones extra.
// Lo usan los carruseles de tarjetas, la selección rápida, los artistas y los mixes.
function Shelf({ title, subtitle, actions, trackClassName = 'carrusel-pista', children }) {
  const trackRef = useRef(null);

  const scroll = (direction) => {
    trackRef.current?.scrollBy({ left: direction * 450, behavior: 'smooth' });
  };

  return (
    <section className="seccion-carrusel">
      <div className="carrusel-header">
        <div className="carrusel-titulos">
          <AtomoTexto texto={title} tipo="seccion" />
          {subtitle && <AtomoTexto texto={subtitle} />}
        </div>
        <div className="carrusel-controles">
          {actions}
          <button type="button" className="btn-carrusel" onClick={() => scroll(-1)} aria-label="Anterior">
            <AtomoIcono nombre="chevron-left" tamano={20} />
          </button>
          <button type="button" className="btn-carrusel" onClick={() => scroll(1)} aria-label="Siguiente">
            <AtomoIcono nombre="chevron-right" tamano={20} />
          </button>
        </div>
      </div>

      <div className={trackClassName} ref={trackRef}>
        {children}
      </div>
    </section>
  );
}

export default Shelf;

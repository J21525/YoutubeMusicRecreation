import { useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QuickPickItem from '../Molecules/busquedaRapida.jsx';
import '../Organisms/selecionRapidaOrganismo.css';

function selecionRapidaOrganismo({ tituloSeccion = 'Selección rápida', canciones = [] }) {
  const pistaRef = useRef(null);//hooksito
  const moverScroll = (direccion) => {
    if (pistaRef.current) {
      const desplazamiento = direccion === 'izquierda' ? -400 : 400;
      pistaRef.current.scrollBy({ left: desplazamiento, behavior: 'smooth' });
    }
  };
  return (
    <section className="seccion-carrusel">
      <div className="carrusel-header">
        <AtomoTexto texto={tituloSeccion} tipo="seccion" />
        <div className="carrusel-controles">
          <AtomoBoton texto="Reproducir todo" tipo="secundario" />
          <button className="btn-carrusel" onClick={() => moverScroll('izquierda')}>
            &lt;
          </button>
          <button className="btn-carrusel" onClick={() => moverScroll('derecha')}>
            &gt;
          </button>
        </div>
      </div>
      <div className="quick-picks-grid" ref={pistaRef}>
        {canciones.map((cancion) => (
          <QuickPickItem
            key={cancion.id}
            portada={cancion.portada}
            titulo={cancion.titulo}
            subtitulo={cancion.subtitulo}
          />
        ))}
      </div>
    </section>
  );
}

export default selecionRapidaOrganismo;

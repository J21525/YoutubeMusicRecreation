import Shelf from './Shelf.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QuickPickItem from '../Molecules/busquedaRapida.jsx';
import '../Organisms/selecionRapidaOrganismo.css';

// "Selección rápida": canciones en columnas de 4 filas, listas para reproducir con un clic.
// canciones: tarjetas de tipo canción (mapSongToCard)
function SelecionRapidaOrganismo({
  tituloSeccion = 'Selección rápida',
  subtitulo,
  canciones = [],
  onPlayItem,
  onPlayAll,
}) {
  return (
    <Shelf
      title={tituloSeccion}
      subtitle={subtitulo}
      trackClassName="quick-picks-grid"
      actions={
        <AtomoBoton
          texto="Reproducir todo"
          tipo="secundario"
          onClick={() => onPlayAll?.(canciones)}
        />
      }
    >
      {canciones.map((cancion) => (
        <QuickPickItem
          key={cancion.id}
          portada={cancion.portada}
          titulo={cancion.titulo}
          subtitulo={cancion.subtitulo}
          onPlay={() => onPlayItem?.(cancion, canciones)}
        />
      ))}
    </Shelf>
  );
}

export default SelecionRapidaOrganismo;

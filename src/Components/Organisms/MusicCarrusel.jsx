import Shelf from './Shelf.jsx';
import TarjetaCancion from '../Molecules/songCard.jsx';

function CarruselMusica({ tituloSeccion, subtitulo, canciones, onPlayItem }) {
  return (
    <Shelf title={tituloSeccion} subtitle={subtitulo}>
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
          track={item.track}
          video={item.video}
          previewVideo={item.previewVideo}
        />
      ))}
    </Shelf>
  );
}

export default CarruselMusica;

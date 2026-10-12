import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import { useVideoFor } from '../../hooks/useVideoLibrary.js';
import { getImageUrl } from '../../services/appDb.js';
import '../Molecules/songCard.css';

function TarjetaCancion({
  portada,
  titulo,
  subtitulo,
  tipo = 'cancion',
  onPlay,
  titleTo,
  artist,
  subtitlePrefix = '',
  subtitleSuffix = '',
  track = null,
  video = null,
  previewVideo = false,
}) {
  // En las secciones de videos la tarjeta trae su video y muestra un fotograma; en las demás solo lleva el símbolo
  const matchedVideo = useVideoFor(track);
  const cardVideo = video ?? matchedVideo;
  // Miniatura del video (un fotograma guardado localmente al sincronizar): cero datos, calidad completa
  const thumbnail = cardVideo ? getImageUrl(`vthumb:${cardVideo.key}`) : null;
  return (
    <div className={`tarjeta-cancion tarjeta-${tipo}`}>
      {/* Zona 1: la portada reproduce */}
      <AtomoImagen
        imagen={previewVideo && thumbnail ? thumbnail : portada}
        textoAlt={titulo}
        tipo={tipo}
        onClick={onPlay}
        hasVideo={Boolean(cardVideo) && !(previewVideo && thumbnail)}
      />

      {/* Zona 2: el título lleva al álbum (si no hay destino, es texto normal) */}
      {titleTo ? (
        <AtomoEnlace texto={titulo} to={titleTo} tipo="cancion" />
      ) : (
        <AtomoTexto texto={titulo} tipo="cancion" />
      )}

      {/* Zona 3: el artista lleva a su página */}
      {artist ? (
        <AtomoTexto>
          {subtitlePrefix}
          <AtomoEnlace texto={artist.name} to={`/artist/${artist.id}`} />
          {subtitleSuffix}
        </AtomoTexto>
      ) : (
        <AtomoTexto texto={subtitulo} />
      )}
    </div>
  );
}

export default TarjetaCancion;

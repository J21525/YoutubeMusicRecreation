import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import AddToPlaylistMenu from './AddToPlaylistMenu.jsx';
import { useVideoFor } from '../../hooks/useVideoLibrary.js';
import { getSongCoverUrl } from '../../utils/mappers.js';
import { formatTime } from '../../utils/formatTime.js';
import '../Molecules/TrackRow.css';

// song: canción tal como la entrega Navidrome
// lead: 'number' (muestra el número de pista) o 'cover' (muestra la portada)
function TrackRow({
  song,
  index,
  lead = 'number',
  isActive = false,
  isFavorite = false,
  showAlbum = false,
  showPlays = false,
  onPlay,
  onToggleFavorite,
  onRemove,
}) {
  // Un clic en la fila reproduce, salvo que el clic sea en un enlace o botón
  const video = useVideoFor(song);

  const handleRowClick = (event) => {
    if (event.target.closest('a, button, input')) return;
    onPlay();
  };

  return (
    <li className={`track-row${isActive ? ' activo' : ''}`} onClick={handleRowClick}>
      <div className="track-row-lead">
        {lead === 'cover' ? (
          <AtomoLazyImage className="track-row-cover" src={getSongCoverUrl(song, 100)} />
        ) : isActive ? (
          <AtomoIcono nombre="play" tamano={16} />
        ) : (
          <span>{index + 1}</span>
        )}
      </div>

      <div className="track-row-main">
        <AtomoTexto texto={song.title} tipo="cancion" />
        <AtomoTexto>
          {song.artistId ? (
            <AtomoEnlace texto={song.artist} to={`/artist/${song.artistId}`} />
          ) : (
            song.artist
          )}
        </AtomoTexto>
      </div>

      {showAlbum && (
        <div className="track-row-cell col-album">
          {song.albumId ? <AtomoEnlace texto={song.album} to={`/album/${song.albumId}`} /> : song.album}
        </div>
      )}

      <span className="track-row-cell col-time">
        {video && (
          <span className="track-row-video" title="Tiene video musical" aria-label="Tiene video musical">
            <AtomoIcono nombre="video" tamano={16} />
          </span>
        )}
        {formatTime(song.duration)}
      </span>

      <div className="track-row-heart">
        <AtomoIconButton
          icono={isFavorite ? 'heart' : 'heart-outline'}
          etiqueta={isFavorite ? 'Quitar de favoritos' : 'Marcar como favorita'}
          activo={isFavorite}
          tamano={20}
          onClick={() => onToggleFavorite(song)}
        />
      </div>

      {showPlays && <span className="track-row-cell col-plays">{song.playCount ?? 0}</span>}

      <div className="track-row-actions">
        {onRemove ? (
          <AtomoIconButton icono="close" etiqueta="Quitar de la lista" tamano={20} onClick={onRemove} />
        ) : (
          <AddToPlaylistMenu songId={song.id} />
        )}
      </div>
    </li>
  );
}

export default TrackRow;

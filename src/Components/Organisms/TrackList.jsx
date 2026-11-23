import TrackRow from '../Molecules/TrackRow.jsx';
import EmptyState from '../Molecules/EmptyState.jsx';
import '../Organisms/TrackList.css';

// Tabla de canciones. Las columnas se adaptan según las opciones y desaparecen en pantallas pequeñas.
function TrackList({
  songs,
  lead = 'number',
  showAlbum = false,
  showPlays = false,
  currentTrackId,
  isFavorite,
  onToggleFavorite,
  onPlaySong,
  onRemove,
  emptyMessage = 'No hay canciones para mostrar.',
}) {
  if (songs.length === 0) return <EmptyState message={emptyMessage} />;

  const leadWidth = lead === 'cover' ? '52px' : '36px';
  const columns = [
    leadWidth,
    'minmax(0, 2fr)',
    showAlbum && 'minmax(0, 1.2fr)',
    '56px', // duración
    '40px', // corazón
    showPlays && '64px',
    '40px', // acciones
  ]
    .filter(Boolean)
    .join(' ');
  const compactColumns = `${leadWidth} minmax(0, 1fr) 40px 40px`;

  return (
    <div className="track-list" style={{ '--cols': columns, '--cols-sm': compactColumns }}>
      <div className="track-list-header" aria-hidden="true">
        <span className="track-list-head-lead">{lead === 'number' ? '#' : ''}</span>
        <span>Título</span>
        {showAlbum && <span className="col-album">Álbum</span>}
        <span className="col-time">Dur.</span>
        <span />
        {showPlays && <span className="col-plays">Plays</span>}
        <span />
      </div>

      <ul className="track-list-body">
        {songs.map((song, index) => (
          <TrackRow
            key={`${song.id}-${index}`}
            song={song}
            index={index}
            lead={lead}
            isActive={currentTrackId === song.id}
            isFavorite={isFavorite(song)}
            showAlbum={showAlbum}
            showPlays={showPlays}
            onPlay={() => onPlaySong(index)}
            onToggleFavorite={onToggleFavorite}
            onRemove={onRemove ? () => onRemove(index) : undefined}
          />
        ))}
      </ul>
    </div>
  );
}

export default TrackList;

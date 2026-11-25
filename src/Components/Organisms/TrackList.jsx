import { useMemo } from 'react';
import TrackRow from '../Molecules/TrackRow.jsx';
import EmptyState from '../Molecules/EmptyState.jsx';
import CollectionToolbar from '../Molecules/CollectionToolbar.jsx';
import Pagination from '../Molecules/Pagination.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import { useCollectionView } from '../../hooks/useCollectionView.js';
import { toTimestamp } from '../../utils/sortValues.js';
import '../Organisms/TrackList.css';

// Cada elemento es { song, originalIndex }: así el orden original sigue disponible al ordenar
const SORT_OPTIONS = {
  title: { label: 'Título', type: 'text', getValue: (entry) => entry.song.title },
  artist: { label: 'Artista', type: 'text', getValue: (entry) => entry.song.artist },
  album: { label: 'Álbum', type: 'text', getValue: (entry) => entry.song.album },
  duration: { label: 'Duración', type: 'number', getValue: (entry) => entry.song.duration },
  plays: { label: 'Reproducciones', type: 'number', getValue: (entry) => entry.song.playCount ?? 0 },
  year: { label: 'Año', type: 'number', getValue: (entry) => entry.song.year ?? 0 },
  genre: { label: 'Género', type: 'text', getValue: (entry) => entry.song.genre },
  bitRate: { label: 'Calidad (kbps)', type: 'number', getValue: (entry) => entry.song.bitRate ?? 0 },
  format: { label: 'Formato', type: 'text', getValue: (entry) => entry.song.suffix },
  added: {
    label: 'Fecha de adición',
    type: 'number',
    getValue: (entry) => toTimestamp(entry.song.created ?? entry.song.createdAt),
  },
  lastPlayed: {
    label: 'Última reproducción',
    type: 'number',
    getValue: (entry) => toTimestamp(entry.song.playDate ?? entry.song.played),
  },
  starred: {
    label: 'Fecha en favoritos',
    type: 'number',
    getValue: (entry) => toTimestamp(entry.song.starredAt ?? entry.song.starred),
  },
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const getSearchText = (entry) =>
  `${entry.song.title} ${entry.song.artist} ${entry.song.album} ${entry.song.genre ?? ''}`;

// Encabezado de columna: al pulsarlo ordena (ascendente → descendente → orden original)
function SortHeader({ label, sortKey, sort, onSort, className }) {
  const isActive = sort?.key === sortKey;
  return (
    <button
      type="button"
      className={`track-list-sort${isActive ? ' activo' : ''}${className ? ` ${className}` : ''}`}
      onClick={() => onSort(sortKey)}
      aria-label={`Ordenar por ${label}`}
    >
      {label}
      {isActive && <AtomoIcono nombre={sort.direction === 'asc' ? 'sort-up' : 'sort-down'} tamano={16} />}
    </button>
  );
}

// Lista de canciones con filtro, orden por columnas y paginación.
// onPlaySong(index, orderedSongs): la cola se arma con las canciones tal como se ven (filtradas y ordenadas).
// onRemove(song, originalIndex): índice dentro de la lista original (para listas de reproducción).
function TrackList({
  songs,
  lead = 'number',
  showAlbum = false,
  showPlays = false,
  showToolbar = songs.length > 10,
  showPagination = true,
  currentTrackId,
  isFavorite,
  onToggleFavorite,
  onPlaySong,
  onRemove,
  emptyMessage = 'No hay canciones para mostrar.',
}) {
  const entries = useMemo(() => songs.map((song, originalIndex) => ({ song, originalIndex })), [songs]);
  const view = useCollectionView(entries, {
    sortOptions: SORT_OPTIONS,
    getSearchText,
    defaultPageSize: 50,
  });
  const orderedSongs = useMemo(
    () => view.processedItems.map((entry) => entry.song),
    [view.processedItems],
  );

  if (songs.length === 0) return <EmptyState message={emptyMessage} />;

  const leadWidth = lead === 'cover' ? 'calc(var(--row-cover) + 8px)' : '36px';
  const columns = [
    leadWidth,
    'minmax(0, 2fr)',
    showAlbum && 'minmax(0, 1.2fr)',
    '64px', // duración
    '40px', // corazón
    showPlays && '72px',
    '40px', // acciones
  ]
    .filter(Boolean)
    .join(' ');
  const compactColumns = `${leadWidth} minmax(0, 1fr) 40px 40px`;

  return (
    <div className="track-list" style={{ '--cols': columns, '--cols-sm': compactColumns }}>
      {showToolbar && (
        <CollectionToolbar
          searchText={view.searchText}
          onSearchChange={view.setSearchText}
          searchPlaceholder="Filtrar por título, artista, álbum o género"
          sortOptions={SORT_OPTIONS}
          sort={view.sort}
          onSortKeyChange={view.setSortKey}
          onToggleDirection={view.toggleDirection}
          filteredCount={view.filteredCount}
          totalCount={view.totalCount}
        />
      )}

      <div className="track-list-header">
        <span className="track-list-head-lead">{lead === 'number' ? '#' : ''}</span>
        <SortHeader label="Título" sortKey="title" sort={view.sort} onSort={view.cycleSort} />
        {showAlbum && (
          <SortHeader label="Álbum" sortKey="album" sort={view.sort} onSort={view.cycleSort} className="col-album" />
        )}
        <SortHeader label="Dur." sortKey="duration" sort={view.sort} onSort={view.cycleSort} className="col-time" />
        <span />
        {showPlays && (
          <SortHeader label="Plays" sortKey="plays" sort={view.sort} onSort={view.cycleSort} className="col-plays" />
        )}
        <span />
      </div>

      {view.filteredCount === 0 ? (
        <EmptyState message="Ninguna canción coincide con el filtro." />
      ) : (
        <ul className="track-list-body">
          {view.pageItems.map((entry, index) => (
            <TrackRow
              key={`${entry.song.id}-${entry.originalIndex}`}
              song={entry.song}
              index={entry.originalIndex}
              lead={lead}
              isActive={currentTrackId === entry.song.id}
              isFavorite={isFavorite(entry.song)}
              showAlbum={showAlbum}
              showPlays={showPlays}
              onPlay={() => onPlaySong(view.pageStart + index, orderedSongs)}
              onToggleFavorite={onToggleFavorite}
              onRemove={onRemove ? () => onRemove(entry.song, entry.originalIndex) : undefined}
            />
          ))}
        </ul>
      )}

      {showPagination && (
        <Pagination
          page={view.page}
          pageCount={view.pageCount}
          pageSize={view.pageSize}
          totalItems={view.filteredCount}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={view.goToPage}
          onPageSizeChange={view.changePageSize}
        />
      )}
    </div>
  );
}

export default TrackList;

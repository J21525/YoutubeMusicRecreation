import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import BarraGeneros from '../Components/Molecules/GenresBar.jsx';
import TopResultCard from '../Components/Molecules/TopResultCard.jsx';
import ArtistCard from '../Components/Molecules/ArtistCard.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useSongList } from '../hooks/useSongList.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { searchLibrary } from '../services/musicService.js';
import {
  getAlbumCoverUrl,
  getArtistPhotoUrl,
  getSongCoverUrl,
  mapAlbumToCard,
  mapPlaylistToCard,
} from '../utils/mappers.js';
import { isFullAlbum, isSmallRelease } from '../utils/releaseKind.js';
import { formatTime } from '../utils/formatTime.js';

const FILTERS = [
  { id: 'songs', label: 'Canciones' },
  { id: 'albums', label: 'Álbumes' },
  { id: 'singles', label: 'Sencillos y EP' },
  { id: 'artists', label: 'Artistas' },
  { id: 'playlists', label: 'Listas' },
];

const PREVIEW_COUNT = 6; // cuántos elementos se ven por tipo cuando no hay filtro

// Elige el "mejor resultado": primero lo que empieza igual que la búsqueda, luego lo primero disponible
const pickTopResult = ({ artists, albums, songs }, query) => {
  const lower = query.toLowerCase();
  const startsWithQuery = (name) => name?.toLowerCase().startsWith(lower);

  if (artists[0] && startsWithQuery(artists[0].name)) return { type: 'artist', item: artists[0] };
  if (albums[0] && startsWithQuery(albums[0].name)) return { type: 'album', item: albums[0] };
  if (songs[0] && startsWithQuery(songs[0].title)) return { type: 'song', item: songs[0] };
  if (songs[0]) return { type: 'song', item: songs[0] };
  if (albums[0]) return { type: 'album', item: albums[0] };
  if (artists[0]) return { type: 'artist', item: artists[0] };
  return null;
};

function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();

  const { data, isLoading, error } = useRemoteData(searchLibrary, query);
  const [filter, setFilter] = useState(null); // null = todo
  const { playItem } = usePlayer();
  const { listPropsFor, playAll } = useSongList();
  const searchListProps = listPropsFor(data?.songs ?? []);

  if (!query) return <EmptyState message="Escribe algo en la barra de búsqueda para encontrar música." />;
  if (isLoading) return <EmptyState message={`Buscando "${query}"...`} />;
  if (error || !data) return <EmptyState message="No se pudo realizar la búsqueda." />;

  const albums = data.albums.filter(isFullAlbum);
  const singles = data.albums.filter(isSmallRelease);
  const total = data.songs.length + data.albums.length + data.artists.length + data.playlists.length;

  if (total === 0) return <EmptyState message={`No encontramos resultados para "${query}".`} />;

  const show = (type) => filter === null || filter === type;
  const limit = (list) => (filter === null ? list.slice(0, PREVIEW_COUNT) : list);

  const top = filter === null ? pickTopResult(data, query) : null;

  const renderTopResult = () => {
    if (!top) return null;

    if (top.type === 'song') {
      const song = top.item;
      return (
        <TopResultCard
          cover={getSongCoverUrl(song, 200)}
          title={song.title}
          subtitle={`Canción • ${song.artist} • ${formatTime(song.duration)}`}
        >
          <AtomoBoton texto="Reproducir" tipo="primario" icono="play" onClick={() => playAll([song])} />
        </TopResultCard>
      );
    }
    if (top.type === 'album') {
      const album = top.item;
      return (
        <TopResultCard
          cover={getAlbumCoverUrl(album, 200)}
          title={album.name}
          subtitle={`Álbum • ${album.artist}`}
        >
          <AtomoBoton texto="Reproducir" tipo="primario" icono="play" onClick={() => playItem(mapAlbumToCard(album))} />
          <AtomoBoton texto="Ver álbum" tipo="secundario" onClick={() => navigate(`/album/${album.id}`)} />
        </TopResultCard>
      );
    }
    const artist = top.item;
    return (
      <TopResultCard
        cover={getArtistPhotoUrl(artist, 200)}
        coverShape="round"
        title={artist.name}
        subtitle="Artista"
      >
        <AtomoBoton texto="Ver artista" tipo="primario" onClick={() => navigate(`/artist/${artist.id}`)} />
      </TopResultCard>
    );
  };

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto={`Resultados para "${query}"`} tipo="seccion" />
      </div>

      <BarraGeneros chips={FILTERS} activeId={filter} onSelect={setFilter} ariaLabel="Filtrar resultados" />

      {top && <div className="search-top">{renderTopResult()}</div>}

      {show('songs') && data.songs.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Canciones" tipo="seccion" />
          <TrackList
            songs={limit(data.songs)}
            lead="cover"
            showAlbum
            showToolbar={false}
            {...searchListProps}
            // La cola se arma con todos los resultados, aunque aquí se vea solo una parte
            onPlaySong={(index) => searchListProps.onPlaySong(index)}
          />
        </section>
      )}

      {show('albums') && albums.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Álbumes" tipo="seccion" />
          <CardGrid items={limit(albums).map(mapAlbumToCard)} onPlayItem={playItem} />
        </section>
      )}

      {show('singles') && singles.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Sencillos y EP" tipo="seccion" />
          <CardGrid items={limit(singles).map(mapAlbumToCard)} onPlayItem={playItem} />
        </section>
      )}

      {show('artists') && data.artists.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Artistas" tipo="seccion" />
          <div className="grid-artistas">
            {limit(data.artists).map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        </section>
      )}

      {show('playlists') && data.playlists.length > 0 && (
        <section className="page-section">
          <AtomoTexto texto="Listas de reproducción" tipo="seccion" />
          <CardGrid items={limit(data.playlists).map(mapPlaylistToCard)} onPlayItem={playItem} />
        </section>
      )}

    </section>
  );
}

export default SearchPage;

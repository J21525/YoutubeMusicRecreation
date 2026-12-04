import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AtomoImagen from '../Components/Atoms/generalImage.jsx';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import DetailHeader from '../Components/Molecules/DetailHeader.jsx';
import PlaybackActions from '../Components/Molecules/PlaybackActions.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import TrackList from '../Components/Organisms/TrackList.jsx';
import { recordPlaylistPlay } from '../utils/listeningHistory.js';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useLibrary } from '../hooks/useLibrary.js';
import { useSongList } from '../hooks/useSongList.js';
import { deletePlaylist, getPlaylistDetails, removeSongFromPlaylist } from '../services/musicService.js';
import { getCoverArtUrl } from '../services/navidromeClient.js';
import { formatDuration } from '../utils/formatTime.js';

// La clave combina el id y la "versión" de las listas, así se vuelve a pedir tras cada cambio
const fetchPlaylist = (key) => getPlaylistDetails(key.split('|')[0]);

function PlaylistPage() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const { playlistsVersion, notifyPlaylistsChanged } = useLibrary();
  const { data: playlist, isLoading, error } = useRemoteData(fetchPlaylist, `${playlistId}|${playlistsVersion}`);
  const { toTracks, listPropsFor, playAll } = useSongList();
  const [actionError, setActionError] = useState('');

  const songs = playlist?.entry ?? [];

  if (isLoading) return <EmptyState message="Cargando lista..." />;
  if (error || !playlist) return <EmptyState message="No se pudo cargar la lista." />;

  const handleRemoveSong = async (_song, index) => {
    try {
      await removeSongFromPlaylist(playlistId, index);
      notifyPlaylistsChanged();
    } catch (err) {
      console.error(err);
      setActionError('No se pudo quitar la canción.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar la lista "${playlist.name}"? Esta acción no se puede deshacer.`)) return;
    try {
      await deletePlaylist(playlistId);
      notifyPlaylistsChanged();
      navigate('/playlists');
    } catch (err) {
      console.error(err);
      setActionError('No se pudo eliminar la lista.');
    }
  };

  return (
    <section>
      <DetailHeader
        image={
          <AtomoImagen
            imagen={getCoverArtUrl(playlist.coverArt ?? `pl-${playlist.id}`, 500)}
            textoAlt={playlist.name}
            tipo="grande"
            onClick={() => {
              recordPlaylistPlay(playlist);
              playAll(songs);
            }}
          />
        }
        label="Lista de reproducción"
        title={playlist.name}
        meta={
          <AtomoTexto
            texto={`${songs.length} canciones${playlist.duration ? ` • ${formatDuration(playlist.duration)}` : ''}`}
          />
        }
      >
        <PlaybackActions tracks={toTracks(songs)} />
        <AtomoBoton texto="Eliminar lista" tipo="secundario" icono="trash" onClick={handleDelete} />
      </DetailHeader>

      {actionError && <EmptyState message={actionError} />}

      <TrackList
        songs={songs}
        lead="cover"
        showAlbum
        onRemove={handleRemoveSong}
        emptyMessage="Esta lista está vacía. Usa el botón «Agregar a una lista» en cualquier canción."
        {...listPropsFor(songs)}
      />
    </section>
  );
}

export default PlaylistPage;

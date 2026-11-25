import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import CollectionBrowser from '../Components/Organisms/CollectionBrowser.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useLibrary } from '../hooks/useLibrary.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { createPlaylist, getPlaylists } from '../services/musicService.js';
import { mapPlaylistToCard } from '../utils/mappers.js';
import { toTimestamp } from '../utils/sortValues.js';

const SORT_OPTIONS = {
  name: { label: 'Nombre', type: 'text', getValue: (playlist) => playlist.name },
  songCount: { label: 'Canciones', type: 'number', getValue: (playlist) => playlist.songCount },
  duration: { label: 'Duración', type: 'number', getValue: (playlist) => playlist.duration },
  created: { label: 'Fecha de creación', type: 'number', getValue: (playlist) => toTimestamp(playlist.created) },
  changed: { label: 'Última modificación', type: 'number', getValue: (playlist) => toTimestamp(playlist.changed) },
  owner: { label: 'Propietario', type: 'text', getValue: (playlist) => playlist.owner },
};
const getSearchText = (playlist) => playlist.name;

function PlaylistsPage() {
  const navigate = useNavigate();
  const { playItem } = usePlayer();
  const { playlistsVersion, notifyPlaylistsChanged } = useLibrary();
  const { data: playlists, isLoading, error } = useRemoteData(getPlaylists, playlistsVersion);

  // El formulario se abre con ?new=1 (también lo usa el botón "Nueva lista" de la barra lateral)
  const [searchParams, setSearchParams] = useSearchParams();
  const isCreating = searchParams.get('new') === '1';
  const [name, setName] = useState('');
  const [formError, setFormError] = useState('');

  const closeForm = () => {
    setName('');
    setFormError('');
    setSearchParams({});
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const created = await createPlaylist(trimmed);
      notifyPlaylistsChanged();
      if (created?.id) navigate(`/playlist/${created.id}`);
      else closeForm();
    } catch (err) {
      console.error(err);
      setFormError('No se pudo crear la lista. Inténtalo de nuevo.');
    }
  };

  return (
    <section>
      <div className="page-header-row">
        <AtomoTexto texto="Listas de reproducción" tipo="seccion" />
        {!isCreating && (
          <AtomoBoton texto="Nueva lista" tipo="primario" icono="plus" onClick={() => setSearchParams({ new: '1' })} />
        )}
      </div>

      {isCreating && (
        <form className="create-playlist-form" onSubmit={handleCreate}>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nombre de la lista"
            aria-label="Nombre de la lista"
            autoFocus
          />
          <AtomoBoton texto="Crear" tipo="primario" disabled={!name.trim()} onClick={handleCreate} />
          <AtomoBoton texto="Cancelar" tipo="secundario" onClick={closeForm} />
          {formError && <EmptyState message={formError} />}
        </form>
      )}

      <CollectionBrowser
        items={playlists ?? []}
        sortOptions={SORT_OPTIONS}
        getSearchText={getSearchText}
        searchPlaceholder="Filtrar por nombre"
        isLoading={isLoading}
        error={error}
        emptyMessage="Aún no tienes listas. Crea la primera con el botón «Nueva lista»."
        renderItems={(visiblePlaylists) => (
          <CardGrid items={visiblePlaylists.map(mapPlaylistToCard)} onPlayItem={playItem} />
        )}
      />
    </section>
  );
}

export default PlaylistsPage;

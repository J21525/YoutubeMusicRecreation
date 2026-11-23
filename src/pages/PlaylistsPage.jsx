import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import AtomoBoton from '../Components/Atoms/generalbutton.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import CardGrid from '../Components/Organisms/CardGrid.jsx';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { useLibrary } from '../hooks/useLibrary.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { createPlaylist, getPlaylists } from '../services/musicService.js';
import { mapPlaylistToCard } from '../utils/mappers.js';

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

      {isLoading && <EmptyState message="Cargando listas..." />}
      {error && <EmptyState message="No se pudieron cargar las listas." />}
      {playlists && (
        <CardGrid
          items={playlists.map(mapPlaylistToCard)}
          onPlayItem={playItem}
          emptyMessage="Aún no tienes listas. Crea la primera con el botón «Nueva lista»."
        />
      )}
    </section>
  );
}

export default PlaylistsPage;

import { useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useLibrary } from '../../hooks/useLibrary.js';
import { addSongToPlaylist, createPlaylist, getPlaylists } from '../../services/musicService.js';
import '../Molecules/PlaylistPicker.css';

// Se monta solo cuando el menú está abierto, para no pedir las listas por cada fila
function PlaylistPicker({ songId, onClose }) {
  const { playlistsVersion, notifyPlaylistsChanged } = useLibrary();
  const { data: playlists, isLoading } = useRemoteData(getPlaylists, playlistsVersion);
  const [message, setMessage] = useState('');
  const [newName, setNewName] = useState('');

  const finish = (text) => {
    setMessage(text);
    notifyPlaylistsChanged();
    setTimeout(onClose, 900);
  };

  const handleAdd = async (playlist) => {
    try {
      await addSongToPlaylist(playlist.id, songId);
      finish(`Agregada a "${playlist.name}"`);
    } catch (error) {
      console.error(error);
      setMessage('No se pudo agregar la canción.');
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    try {
      await createPlaylist(name, songId);
      finish(`Lista "${name}" creada`);
    } catch (error) {
      console.error(error);
      setMessage('No se pudo crear la lista.');
    }
  };

  return (
    <div className="playlist-picker">
      <AtomoTexto texto="Agregar a una lista" tipo="etiqueta" />

      {message ? (
        <p className="playlist-picker-message">{message}</p>
      ) : (
        <>
          {isLoading && <p className="playlist-picker-message">Cargando listas...</p>}
          <ul className="playlist-picker-list">
            {(playlists ?? []).map((playlist) => (
              <li key={playlist.id}>
                <button type="button" onClick={() => handleAdd(playlist)}>
                  {playlist.name}
                </button>
              </li>
            ))}
          </ul>
          <form className="playlist-picker-form" onSubmit={handleCreate}>
            <input
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Nueva lista..."
              aria-label="Nombre de la nueva lista"
            />
            <button type="submit" disabled={!newName.trim()}>
              Crear
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default PlaylistPicker;

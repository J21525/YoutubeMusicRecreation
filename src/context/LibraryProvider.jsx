import { useState } from 'react';
import { LibraryContext } from './LibraryContext.js';

// Guarda un "contador de versión" de las listas de reproducción.
// Cuando se crea o borra una lista, subimos el contador y todo lo que depende de él se vuelve a pedir.
function LibraryProvider({ children }) {
  const [playlistsVersion, setPlaylistsVersion] = useState(0);

  const notifyPlaylistsChanged = () => setPlaylistsVersion((version) => version + 1);

  return (
    <LibraryContext.Provider value={{ playlistsVersion, notifyPlaylistsChanged }}>
      {children}
    </LibraryContext.Provider>
  );
}

export default LibraryProvider;

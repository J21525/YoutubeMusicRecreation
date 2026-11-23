import { useEffect, useRef, useState } from 'react';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import PlaylistPicker from './PlaylistPicker.jsx';
import '../Molecules/AddToPlaylistMenu.css';

// placement: 'down' abre hacia abajo (filas), 'up' hacia arriba (barra del reproductor)
function AddToPlaylistMenu({ songId, placement = 'down' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Se cierra al hacer clic fuera o al pulsar Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleMouseDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="playlist-menu" ref={containerRef}>
      <AtomoIconButton
        icono="playlist-add"
        etiqueta="Agregar a una lista"
        activo={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      />
      {isOpen && (
        <div className={`playlist-popover ${placement}`}>
          <PlaylistPicker songId={songId} onClose={() => setIsOpen(false)} />
        </div>
      )}
    </div>
  );
}

export default AddToPlaylistMenu;

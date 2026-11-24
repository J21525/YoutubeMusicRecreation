import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/busquedaRapida.css';

// Una fila de la "Selección rápida": portada pequeña + título y artista. Un clic reproduce.
function BusquedaRapida({ portada, titulo, subtitulo, onPlay }) {
  const handleClick = (event) => {
    if (event.target.closest('a, button')) return;
    onPlay?.();
  };

  return (
    <div className="quick-pick-item" onClick={handleClick}>
      <AtomoImagen imagen={portada} textoAlt={titulo} tipo="mini" />
      <div className="quick-pick-info">
        <AtomoTexto texto={titulo} tipo="cancion" />
        <AtomoTexto texto={subtitulo} tipo="secundario" />
      </div>
    </div>
  );
}

export default BusquedaRapida;

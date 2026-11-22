import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/busquedaRapida.css';

function BusquedaRapida({ portada, titulo, subtitulo }) {
  return (
    <div className="quick-pick-item">
      <AtomoImagen imagen={portada} textoAlt={titulo} tipo="mini" />
      <div className="quick-pick-info">
        <AtomoTexto texto={titulo} tipo="cancion" />
        <AtomoTexto texto={subtitulo} tipo="secundario" />
      </div>
    </div>
  );
}

export default BusquedaRapida;

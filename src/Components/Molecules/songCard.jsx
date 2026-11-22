import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/songCard.css';

function TarjetaCancion({ portada, titulo, subtitulo, tipo = 'cancion' }) {
  return (
    <div className={`tarjeta-cancion tarjeta-${tipo}`}>
      <AtomoImagen imagen={portada} textoAlt={titulo} tipo={tipo} />
      <AtomoTexto texto={titulo} tipo="cancion" />
      <AtomoTexto texto={subtitulo} />
    </div>
  );
}

export default TarjetaCancion;
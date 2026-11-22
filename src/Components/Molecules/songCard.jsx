import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';

function TarjetaCancion({ portada, titulo, subtitulo, tipo = 'cancion' }) {
  return (
    <article className={`tarjeta-cancion tarjeta-${tipo}`}>
      <AtomoImagen imagen={portada} textoAlt={titulo} tipo={tipo} />
      <AtomoTexto texto={titulo} tipo="cancion" />
      <AtomoTexto texto={subtitulo} />
    </article>
  );
}

export default TarjetaCancion;
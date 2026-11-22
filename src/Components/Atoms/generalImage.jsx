import '../Atoms/generalImage.css'
function AtomoImagen({imagen, textoAlt, tipo = 'album'}) { // En default es Album, ojito
  const botonPlay = (
    <svg className="play" viewBox="0 0 24 24">
      <path d="M8 5v14l11-7z" />
    </svg>
  ); // Esta constante es buscada bro
  
  if (tipo == 'video') {
    return (
      <div className="espacio-imagen video">
        <img src={imagen} alt={textoAlt} className="imagen" />
        {botonPlay}
      </div>
    );
  }
  if (tipo == 'cancion') {
    return (
      <div className="espacio-imagen cancion">
        <img src={imagen} alt={textoAlt} className="imagen" />
        {botonPlay}
      </div>
    );
  }
  if (tipo == 'mini') {
    return (
      <div className="espacio-imagen mini">
        <img src={imagen} alt={textoAlt} className="imagen" />
        {botonPlay}
      </div>
    );
  }
  if (tipo == 'icono') {
    return (
      <div className="espacio-imagen icono">
        <img src={imagen} alt={textoAlt} className="imagen" />
      </div>
    );
  }
  return (
    <div className="espacio-imagen album">
      <img src={imagen} alt={textoAlt} className="imagen"/>
    </div>
  );
}

export default AtomoImagen;

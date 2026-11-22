/* function AtomoImagen({imagen, textoAlt, formato, iconoPlay = false }) { // En default el play no va a aparecer, hasta que sea vídeo
  if (formato == 'album') return 
    <div className={`TarjetaAlbum`}>
      <img src={src} alt={textoAlt} className="imagen" />
      {iconoPlay && <span className="botonPlay">play</span>}
    </div> 
    return <div className={`TarjetaAlbum`}>
      <img src={src} alt={textoAlt} className="imagen" />
      {<span className="botonPlay">play</span>}
    </div>
} */

function AtomoImagen({imagen, textoAlt, tipo = 'album'}) { // En default es Album, ojito
  const botonPlay = (
    <svg className="play" viewBox="0 0 24 24">
      <path d="M8 5v14l11-7z" />
    </svg>
  ); // Esta constante es chatgepeteada bro  
  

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
  if (tipo == 'icono') {
    return (
      <div className="espacio-imagen icono">
        <img src={imagen} alt={textoAlt} className="imagen" />
      </div>
    );
  }
  return (
    <div className="caja-img album">
      <img src={imagen} alt={textoAlt} className="imagen"/>
    </div>
  );
}

export default AtomoImagen;
import '../Atoms/generalText.css'

function AtomoTexto({ texto, tipo = 'secundario', children }) {
  if (tipo == 'seccion') 
    return <h2 className="titulo-seccion">{texto}</h2>; // No es título, pero igualmente ocupa jerarquía
  if (tipo == 'cancion') 
    return <h3 className="titulo-cancion">{texto}</h3>; // 
  if (tipo == 'principal')
    return <h1 className="titulo-principal">{texto}</h1>; // Título de las páginas de detalle
  if (tipo == 'etiqueta')
    return <span className="texto-etiqueta">{texto}</span>; // Rótulo pequeño en mayúsculas (ej. ÁLBUM)
  if (tipo == 'menu') 
    return <span className="texto-menu">{texto}</span>; // Este texto como es span se debe ajustar creo...
  return <p className="texto-secundario">{children ?? texto}</p>; // Este será el texto final que va a regresar si es otro tipo o no se indica
}

export default AtomoTexto; 
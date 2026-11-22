function AtomoBoton({ texto, tipo = 'secundario', onClick }) {

  //Nueva playlist/Sign in/Cerrar sesión
  if (tipo === 'primario') {
    return (
      <button className="btn-primario" onClick={onClick}>
        {texto}
      </button>
    );
  }

  //Botones cilindrales o como se diga 
  return (
    <button className="btn-secundario" onClick={onClick}>
      {texto}
    </button>
  );
}

export default AtomoBoton;

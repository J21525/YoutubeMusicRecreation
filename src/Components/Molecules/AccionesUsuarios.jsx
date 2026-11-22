import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoBoton from '../Atoms/botton.jsx';

function AccionesUsuario({ estaLogueado = true, alCambiarSesion, fotoPerfil }) {
  return (
    <div className="acciones-usuario">
      {estaLogueado ? (
        <>
          {/* Avatar*/}
          <div className="avatar-perfil" title="Perfil de usuario">
            <AtomoImagen imagen={fotoPerfil} textoAlt="Perfil" tipo="icono" />
          </div>
          {/*Cerrar sesión*/}
          <AtomoBoton texto="Cerrar sesión" tipo="secundario" onClick={alCambiarSesion} />
        </>
      ) : (
        /*visitante*/
        <AtomoBoton texto="Sign in" tipo="primario" onClick={alCambiarSesion} />
      )}
    </div>
  );
}

export default AccionesUsuario;

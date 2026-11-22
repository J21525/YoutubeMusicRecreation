import AtomoImagen from '../Atoms/generalImage.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import '../Molecules/AccionesUsuarios.css';

function AccionesUsuario({ estaLogueado = true, alCambiarSesion, fotoPerfil }) {
  return (
    <div className="acciones-usuario">
      {estaLogueado ? (
        <>
          <div className="avatar-perfil" title="Perfil de usuario">
            <AtomoImagen imagen={fotoPerfil} textoAlt="Perfil" tipo="icono" />
          </div>
          <AtomoBoton texto="Cerrar sesión" tipo="secundario" onClick={alCambiarSesion} />
        </>
      ) : (
        <AtomoBoton texto="Sign in" tipo="primario" onClick={alCambiarSesion} />
      )}
    </div>
  );
}

export default AccionesUsuario;

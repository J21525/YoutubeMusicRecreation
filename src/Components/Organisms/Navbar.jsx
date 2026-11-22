import BarraBusqueda from '../Molecules/BarraBusqueda.jsx';
import AccionesUsuario from '../Molecules/AccionesUsuarios.jsx';

function Navbar({ estaLogueado, alCambiarSesion, fotoPerfil }) {
  return (
    <header className="navbar-superior">
      <BarraBusqueda />
      <AccionesUsuario 
        estaLogueado={estaLogueado} 
        alCambiarSesion={alCambiarSesion} 
        fotoPerfil={fotoPerfil} 
      />
    </header>
  );
}

export default Navbar;

import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BarraBusqueda from '../Molecules/BarraBusqueda.jsx';
import AccionesUsuario from '../Molecules/AccionesUsuarios.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import '../Organisms/Navbar.css';

function Navbar({ estaLogueado, alCambiarSesion, fotoPerfil, isSidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const timerRef = useRef(null);

  const goToSearch = (value) => {
    const text = value.trim();
    if (!text) return;
    // Si ya estamos en la búsqueda reemplazamos la entrada, para no llenar el historial de letras sueltas
    const replace = window.location.pathname === '/search';
    navigate(`/search?q=${encodeURIComponent(text)}`, { replace });
  };

  // Buscamos automáticamente 400 ms después de que se deja de escribir
  const handleChange = (value) => {
    setQuery(value);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => goToSearch(value), 400);
  };

  const handleSubmit = () => {
    clearTimeout(timerRef.current);
    goToSearch(query);
  };

  return (
    <header className="navbar-superior">
      {!isSidebarOpen && (
        <AtomoIconButton icono="menu" etiqueta="Mostrar menú" onClick={onToggleSidebar} />
      )}
      <BarraBusqueda value={query} onChange={handleChange} onSubmit={handleSubmit} />
      <AccionesUsuario
        estaLogueado={estaLogueado}
        alCambiarSesion={alCambiarSesion}
        fotoPerfil={fotoPerfil}
      />
    </header>
  );
}

export default Navbar;

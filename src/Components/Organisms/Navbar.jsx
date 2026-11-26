import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BarraBusqueda from '../Molecules/BarraBusqueda.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import ProfileMenu from '../Molecules/ProfileMenu.jsx';
import { useSettings } from '../../hooks/useSettings.js';
import { useUi } from '../../hooks/useUi.js';
import { useReloadData } from '../../hooks/useReloadData.js';
import '../Organisms/Navbar.css';

function Navbar({ isSidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const timerRef = useRef(null);
  const { settings } = useSettings();
  const { openSettings } = useUi();
  const { reload, isReloading } = useReloadData();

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

      <div className="navbar-actions">
        {/* Solo tiene sentido cuando hay datos precargados que actualizar */}
        {settings.useCache && (
          <AtomoIconButton
            icono="refresh"
            etiqueta="Recargar datos"
            spinning={isReloading}
            onClick={reload}
          />
        )}
        <AtomoIconButton icono="settings" etiqueta="Configuración" onClick={openSettings} />
        <ProfileMenu />
      </div>
    </header>
  );
}

export default Navbar;

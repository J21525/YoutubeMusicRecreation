import { useEffect, useRef, useState } from 'react';
import ProfileAvatar from '../Atoms/ProfileAvatar.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useUi } from '../../hooks/useUi.js';
import { bannerCss } from '../../utils/banner.js';
import '../Molecules/ProfileMenu.css';

// Botón con la imagen del perfil en la barra superior: muestra quién está dentro y permite cerrar sesión
function ProfileMenu() {
  const { activeProfile, isGuest, signOut } = useAuth();
  const { openSettings } = useUi();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!activeProfile) return null;

  return (
    <div className="profile-menu" ref={containerRef}>
      <button
        type="button"
        className="profile-menu-button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Cuenta de ${activeProfile.displayName}`}
      >
        <ProfileAvatar avatarId={activeProfile.avatarId} customImage={activeProfile.customImage} name="" size={34} />
      </button>

      {isOpen && (
        <div className="profile-menu-popover" role="menu">
          <div
            className="profile-menu-header"
            style={bannerCss(activeProfile.bannerImageId) ? { backgroundImage: bannerCss(activeProfile.bannerImageId) } : undefined}
          >
            <ProfileAvatar avatarId={activeProfile.avatarId} customImage={activeProfile.customImage} name="" size={44} />
            <div className="profile-menu-names">
              <strong>{activeProfile.displayName}</strong>
              <span>{isGuest ? 'Sesión de invitado' : `@${activeProfile.username}`}</span>
              {activeProfile.bio && <span>{activeProfile.bio}</span>}
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item"
            onClick={() => {
              setIsOpen(false);
              openSettings();
            }}
          >
            <AtomoIcono nombre="settings" tamano={18} />
            Configuración
          </button>
          <button type="button" role="menuitem" className="profile-menu-item" onClick={signOut}>
            <AtomoIcono nombre="logout" tamano={18} />
            {isGuest ? 'Salir del modo invitado' : 'Cerrar sesión'}
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;

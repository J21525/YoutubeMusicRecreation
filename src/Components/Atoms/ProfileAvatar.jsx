import { findAvatar } from '../../config/avatarOptions.js';
import { AVATAR_ART } from '../../config/avatarArt.jsx';
import '../Atoms/ProfileAvatar.css';

// Imagen de perfil: una foto (propia o de src/assets/avatars) o una ilustración predeterminada.
function ProfileAvatar({ avatarId, customImage, name = '', size = 96 }) {
  const style = { width: size, height: size };
  const avatar = findAvatar(avatarId);
  const photo = customImage ?? avatar.src;

  if (photo) {
    return <img className="profile-avatar" src={photo} alt={name} style={style} />;
  }

  const Art = AVATAR_ART[avatar.id];
  return (
    <span
      className="profile-avatar"
      style={{ ...style, backgroundImage: `linear-gradient(135deg, ${avatar.from}, ${avatar.to})` }}
      role="img"
      aria-label={name || avatar.label}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false">
        {Art ? <Art /> : null}
      </svg>
    </span>
  );
}

export default ProfileAvatar;

import ProfileAvatar from '../Atoms/ProfileAvatar.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Molecules/ProfileCard.css';

// Tarjeta de perfil estilo Netflix: imagen grande y nombre debajo.
// "add" dibuja el cuadro con "+" para agregar una cuenta nueva.
function ProfileCard({ profile, label, isAdd = false, isEditing = false, isSelected = false, onSelect }) {
  const name = isAdd ? label : profile.displayName;

  return (
    <li className="profile-card-item">
      <button
        type="button"
        className={`profile-card${isSelected ? ' is-selected' : ''}`}
        onClick={onSelect}
        aria-label={isEditing && !isAdd ? `Editar perfil ${name}` : name}
      >
        <span className="profile-card-image">
          {isAdd ? (
            <span className="profile-card-add">
              <AtomoIcono nombre="plus" tamano={44} />
            </span>
          ) : (
            <ProfileAvatar avatarId={profile.avatarId} customImage={profile.customImage} name="" size={120} />
          )}
          {isEditing && !isAdd && (
            <span className="profile-card-edit" aria-hidden="true">
              <AtomoIcono nombre="edit" tamano={32} />
            </span>
          )}
        </span>
        <span className="profile-card-name">{name}</span>
        {!isAdd && profile.isGuest && <span className="profile-card-note">Sin registro</span>}
      </button>
    </li>
  );
}

export default ProfileCard;

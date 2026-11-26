import AtomoBoton from '../Atoms/generalbutton.jsx';
import ProfileCard from '../Molecules/ProfileCard.jsx';
import { GUEST_PROFILE, MAX_PROFILES } from '../../config/authConfig.js';
import '../Organisms/ProfileSelector.css';

// "¿Quién está escuchando?": perfiles guardados en este dispositivo + invitado + agregar cuenta
function ProfileSelector({ profiles, isEditing, onToggleEditing, onSelectProfile, onAddAccount, onSelectGuest }) {
  const canAdd = profiles.length < MAX_PROFILES;

  return (
    <section className="profile-selector" aria-labelledby="profile-selector-title">
      <h1 id="profile-selector-title" className="profile-selector-title">
        {isEditing ? 'Administrar perfiles' : '¿Quién está escuchando?'}
      </h1>

      <ul className="profile-selector-grid">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.accountId}
            profile={profile}
            isEditing={isEditing}
            onSelect={() => onSelectProfile(profile)}
          />
        ))}
        {!isEditing && <ProfileCard profile={GUEST_PROFILE} onSelect={onSelectGuest} />}
        {!isEditing && canAdd && <ProfileCard isAdd label="Agregar cuenta" onSelect={onAddAccount} />}
      </ul>

      {profiles.length > 0 && (
        <AtomoBoton
          texto={isEditing ? 'Listo' : 'Administrar perfiles'}
          tipo={isEditing ? 'primario' : 'secundario'}
          icono={isEditing ? 'check' : 'edit'}
          onClick={onToggleEditing}
        />
      )}
    </section>
  );
}

export default ProfileSelector;

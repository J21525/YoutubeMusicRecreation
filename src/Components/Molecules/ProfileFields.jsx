import { useState } from 'react';
import ProfileAvatar from '../Atoms/ProfileAvatar.jsx';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AvatarPicker from './AvatarPicker.jsx';
import '../Molecules/ProfileFields.css';

// Nombre e imagen del perfil. Se usa al crear una cuenta y al editar un perfil.
function ProfileFields({ displayName, avatarId, customImage, nameError, onChange, disabled = false }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  return (
    <div className="profile-fields">
      <div className="profile-fields-top">
        <ProfileAvatar avatarId={avatarId} customImage={customImage} name="Imagen de perfil" size={84} />
        <div className="profile-fields-name">
          <AtomoTextField
            id="profile-display-name"
            label="Nombre del perfil"
            value={displayName}
            onChange={(value) => onChange({ displayName: value })}
            autoComplete="nickname"
            maxLength={24}
            error={nameError}
            disabled={disabled}
          />
          <AtomoBoton
            texto={isPickerOpen ? 'Ocultar imágenes' : 'Cambiar imagen'}
            onClick={() => setIsPickerOpen((open) => !open)}
            disabled={disabled}
          />
        </div>
      </div>
      {isPickerOpen && (
        <AvatarPicker
          avatarId={avatarId}
          customImage={customImage}
          onChange={(changes) => onChange({ avatarId: changes.avatarId, customImage: changes.customImage })}
        />
      )}
    </div>
  );
}

export default ProfileFields;

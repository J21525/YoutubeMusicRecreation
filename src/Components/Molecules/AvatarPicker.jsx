import { useRef, useState } from 'react';
import ProfileAvatar from '../Atoms/ProfileAvatar.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import { AVATAR_GROUPS } from '../../config/avatarOptions.js';
import { imageFileToAvatar } from '../../utils/profileStorage.js';
import '../Molecules/AvatarPicker.css';

// Selector de imagen de perfil: dibujos por grupos o una foto propia (se guarda solo en este dispositivo)
function AvatarPicker({ avatarId, customImage, onChange }) {
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const image = await imageFileToAvatar(file);
      setUploadError('');
      onChange({ avatarId, customImage: image });
    } catch (error) {
      setUploadError(error.message);
    }
  };

  return (
    <div className="avatar-picker">
      {AVATAR_GROUPS.map((group) => (
        <fieldset key={group.id} className="avatar-picker-group">
          <legend>{group.label}</legend>
          <div className="avatar-picker-grid">
            {group.avatars.map((avatar) => {
              const isSelected = !customImage && avatarId === avatar.id;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  className={`avatar-picker-option${isSelected ? ' is-selected' : ''}`}
                  aria-pressed={isSelected}
                  aria-label={avatar.label}
                  title={avatar.label}
                  onClick={() => onChange({ avatarId: avatar.id, customImage: null })}
                >
                  <ProfileAvatar avatarId={avatar.id} name="" size={56} />
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="avatar-picker-upload">
        {customImage && <ProfileAvatar customImage={customImage} name="Tu foto" size={56} />}
        <AtomoBoton texto={customImage ? 'Cambiar foto' : 'Usar mi propia foto'} onClick={() => fileInputRef.current?.click()} />
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleFile} />
        {uploadError && (
          <p className="avatar-picker-error" role="alert">
            {uploadError}
          </p>
        )}
      </div>
    </div>
  );
}

export default AvatarPicker;

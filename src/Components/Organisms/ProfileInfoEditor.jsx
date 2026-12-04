import { useRef, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import ColorPicker from '../Molecules/ColorPicker.jsx';
import ProfileFields from '../Molecules/ProfileFields.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { deleteImage, saveImage } from '../../services/appDb.js';
import { bannerCss } from '../../utils/banner.js';
import { WALLPAPERS } from '../../config/wallpapers.js';
import { validateDisplayName } from '../../utils/credentialRules.js';
import { imageFileToBlob } from '../../utils/profileStorage.js';
import { ACCENT_PRESETS } from '../../config/settingsOptions.js';
import '../Organisms/ProfileInfoEditor.css';

// Edita la información del usuario dentro de la app: nombre, imagen, banner, descripción y color de perfil.
// Se guarda en la base de datos interna de este dispositivo; no cambia nada en Navidrome.
function ProfileInfoEditor() {
  const { activeProfile, updateProfile } = useAuth();
  const bannerInputRef = useRef(null);
  const [look, setLook] = useState({
    displayName: activeProfile.displayName,
    avatarId: activeProfile.avatarId,
    customImage: activeProfile.customImage,
  });
  const [bio, setBio] = useState(activeProfile.bio ?? '');
  const [color, setColor] = useState(activeProfile.color ?? 'theme');
  const [bannerId, setBannerId] = useState(activeProfile.bannerImageId);
  const [nameError, setNameError] = useState('');
  const [message, setMessage] = useState('');

  const bannerImage = bannerCss(bannerId);

  const handleBanner = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const id = `banner:${activeProfile.accountId}`;
      await saveImage(id, await imageFileToBlob(file, 1200));
      setBannerId(id);
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const removeBanner = async () => {
    await deleteImage(`banner:${activeProfile.accountId}`);
    setBannerId(null);
  };

  const handleSave = () => {
    const error = validateDisplayName(look.displayName);
    setNameError(error);
    if (error) return;
    updateProfile(activeProfile.accountId, {
      ...look,
      displayName: look.displayName.trim() || activeProfile.username,
      bio: bio.trim().slice(0, 120),
      color: color === 'theme' ? null : color,
      bannerImageId: bannerId,
    });
    setMessage('Perfil guardado.');
  };

  return (
    <div className="profile-info-editor">
      <div
        className="profile-info-banner"
        style={bannerImage ? { backgroundImage: bannerImage } : { backgroundColor: color === 'theme' ? undefined : color }}
      >
        <div className="profile-info-banner-actions">
          <AtomoBoton texto="Subir mi foto" onClick={() => bannerInputRef.current?.click()} />
          {bannerImage && <AtomoBoton texto="Quitar" onClick={removeBanner} />}
        </div>
        <input ref={bannerInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleBanner} />
      </div>

      <div className="profile-info-presets" role="radiogroup" aria-label="Banners incluidos">
        {WALLPAPERS.map((wallpaper) => (
          <button
            key={wallpaper.id}
            type="button"
            role="radio"
            aria-checked={bannerId === `builtin:${wallpaper.id}`}
            aria-label={`Banner ${wallpaper.label}`}
            title={wallpaper.label}
            className={`profile-info-preset${bannerId === `builtin:${wallpaper.id}` ? ' is-selected' : ''}`}
            style={{ backgroundImage: bannerCss(`builtin:${wallpaper.id}`) }}
            onClick={() => setBannerId(`builtin:${wallpaper.id}`)}
          />
        ))}
      </div>

      <ProfileFields
        displayName={look.displayName}
        avatarId={look.avatarId}
        customImage={look.customImage}
        nameError={nameError}
        onChange={(changes) => setLook((current) => ({ ...current, ...changes }))}
      />

      <AtomoTextField id="profile-bio" label="Descripción (opcional)" value={bio} onChange={setBio} maxLength={120} autoComplete="off" />

      <div className="profile-info-color">
        <span className="text-field-label">Color de tu perfil</span>
        <ColorPicker value={color} presets={ACCENT_PRESETS} onChange={setColor} themeLabel="Sin color" />
      </div>

      <div className="profile-info-actions">
        <AtomoBoton texto="Guardar perfil" tipo="primario" icono="check" onClick={handleSave} />
        {message && <span className="profile-info-message" role="status">{message}</span>}
      </div>
    </div>
  );
}

export default ProfileInfoEditor;

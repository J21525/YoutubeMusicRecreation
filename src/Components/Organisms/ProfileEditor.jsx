import { useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import ProfileFields from '../Molecules/ProfileFields.jsx';
import { validateDisplayName } from '../../utils/credentialRules.js';
import { hasVault } from '../../utils/vault.js';
import '../Organisms/LoginForm.css';

// Edita el nombre y la imagen de un perfil guardado, o lo olvida (borra sus datos locales).
// Los cambios solo existen en este dispositivo: nunca se envían a Navidrome.
function ProfileEditor({ profile, onSave, onForget, onRemoveVault, onBack }) {
  const [look, setLook] = useState({
    displayName: profile.displayName,
    avatarId: profile.avatarId,
    customImage: profile.customImage,
  });
  const [nameError, setNameError] = useState('');
  const [isConfirmingForget, setIsConfirmingForget] = useState(false);

  const handleSave = () => {
    const error = validateDisplayName(look.displayName);
    setNameError(error);
    if (error) return;
    onSave({ ...look, displayName: look.displayName.trim() || profile.username });
  };

  return (
    <div className="login-form">
      <div className="login-form-header">
        <AtomoIconButton icono="chevron-left" etiqueta="Volver a los perfiles" onClick={onBack} />
        <AtomoTexto texto="Editar perfil" tipo="seccion" />
      </div>

      <AtomoTexto texto={`Cuenta de Navidrome: ${profile.username}`} />

      <ProfileFields
        displayName={look.displayName}
        avatarId={look.avatarId}
        customImage={look.customImage}
        nameError={nameError}
        onChange={(changes) => setLook((current) => ({ ...current, ...changes }))}
      />

      <AtomoBoton tipo="primario" texto="Guardar cambios" icono="check" onClick={handleSave} />

      {hasVault(profile.accountId) && (
        <AtomoBoton tipo="secundario" texto="Quitar clave de acceso rápido" icono="lock" onClick={onRemoveVault} />
      )}

      {isConfirmingForget ? (
        <>
          <AtomoTexto texto="Se borrará este perfil y su configuración de este dispositivo. Tu cuenta de Navidrome no se toca." />
          <AtomoBoton tipo="secundario" texto="Sí, olvidar perfil" icono="trash" onClick={onForget} />
          <AtomoBoton tipo="secundario" texto="Cancelar" onClick={() => setIsConfirmingForget(false)} />
        </>
      ) : (
        <AtomoBoton tipo="secundario" texto="Olvidar este perfil" icono="trash" onClick={() => setIsConfirmingForget(true)} />
      )}
    </div>
  );
}

export default ProfileEditor;

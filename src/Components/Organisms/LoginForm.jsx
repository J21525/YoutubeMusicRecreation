import { useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import ProfileAvatar from '../Atoms/ProfileAvatar.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import PasswordField from '../Molecules/PasswordField.jsx';
import ProfileFields from '../Molecules/ProfileFields.jsx';
import LoginSkeleton from '../Molecules/LoginSkeleton.jsx';
import { DEFAULT_AVATAR_ID, GUEST_CREDENTIALS } from '../../config/authConfig.js';
import { validateDisplayName, validatePassword, validateUsername } from '../../utils/credentialRules.js';
import { MIN_VAULT_SECRET_LENGTH, hasVault, isVaultAvailable } from '../../utils/vault.js';
import '../Organisms/LoginForm.css';

// Formulario de acceso en tres modos:
// - "existing": un perfil ya guardado; solo se pide la contraseña (nunca se guarda)
// - "new": cuenta nueva; usuario, contraseña y datos del perfil
// - "guest": credenciales de invitado fijas, cargadas y bloqueadas
function LoginForm({ mode, profile, isSubmitting, serverError, onSubmit, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [look, setLook] = useState({ displayName: '', avatarId: DEFAULT_AVATAR_ID, customImage: null });
  const [errors, setErrors] = useState({});
  const [saveVault, setSaveVault] = useState(false);
  const [vaultSecret, setVaultSecret] = useState('');

  const isGuest = mode === 'guest';
  const isExisting = mode === 'existing';
  // Perfil con clave rápida guardada: se entra con ella, o con la contraseña si la persona lo prefiere
  const [usePassword, setUsePassword] = useState(false);
  const isQuickLogin = isExisting && hasVault(profile.accountId) && isVaultAvailable() && !usePassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (isGuest) {
      onSubmit({});
      return;
    }

    if (isQuickLogin) {
      const secretError = vaultSecret ? '' : 'Escribe tu clave de acceso rápido.';
      setErrors({ vaultSecret: secretError });
      if (secretError) return;
      const secret = vaultSecret;
      setVaultSecret('');
      await onSubmit({ vault: true, secret, remember });
      return;
    }

    const nextErrors = {
      vaultSecret:
        saveVault && vaultSecret.length < MIN_VAULT_SECRET_LENGTH
          ? `La clave de acceso rápido necesita al menos ${MIN_VAULT_SECRET_LENGTH} caracteres.`
          : '',
      username: isExisting ? '' : validateUsername(username),
      password: validatePassword(password),
      displayName: isExisting ? '' : validateDisplayName(look.displayName),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    const values = {
      username: isExisting ? profile.username : username.trim(),
      password,
      remember,
      vaultSecret: saveVault ? vaultSecret : undefined,
      ...(isExisting ? {} : look),
    };
    // La contraseña y la clave rápida se borran del formulario en cuanto se envían, haya salido bien o mal
    setPassword('');
    setVaultSecret('');
    await onSubmit(values);
  };

  if (isSubmitting) {
    return (
      <div className="login-form login-form-loading">
        <LoginSkeleton message={isGuest ? 'Entrando como invitado…' : 'Verificando credenciales…'} />
      </div>
    );
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <div className="login-form-header">
        <AtomoIconButton icono="chevron-left" etiqueta="Volver a los perfiles" onClick={onBack} />
        <AtomoTexto
          texto={isGuest ? 'Entrar como invitado' : isExisting ? `Hola, ${profile.displayName}` : 'Agregar cuenta'}
          tipo="seccion"
        />
      </div>

      {isExisting && (
        <div className="login-form-profile">
          <ProfileAvatar avatarId={profile.avatarId} customImage={profile.customImage} name="" size={72} />
          <AtomoTexto texto="Escribe tu contraseña de Navidrome para continuar." />
        </div>
      )}

      {isGuest && (
        <AtomoTexto texto="Las credenciales del invitado ya están cargadas y no se pueden cambiar." />
      )}

      {mode === 'new' && (
        <ProfileFields
          displayName={look.displayName}
          avatarId={look.avatarId}
          customImage={look.customImage}
          nameError={errors.displayName}
          onChange={(changes) => setLook((current) => ({ ...current, ...changes }))}
        />
      )}

      <AtomoTextField
        id="login-username"
        label="Usuario de Navidrome"
        name="username"
        autoComplete="username"
        value={isGuest ? GUEST_CREDENTIALS.username : isExisting ? profile.username : username}
        onChange={setUsername}
        readOnly={isGuest || isExisting}
        error={errors.username}
        maxLength={64}
        autoFocus={mode === 'new'}
      />

      {isQuickLogin ? (
        <>
          <PasswordField
            id="login-quick-secret"
            label="Clave de acceso rápido"
            value={vaultSecret}
            onChange={setVaultSecret}
            error={errors.vaultSecret}
            autoFocus
          />
          <button type="button" className="login-form-link" onClick={() => setUsePassword(true)}>
            Usar mi contraseña de Navidrome
          </button>
        </>
      ) : (
        <PasswordField
          id="login-password"
          value={isGuest ? GUEST_CREDENTIALS.password : password}
          onChange={setPassword}
          readOnly={isGuest}
          error={errors.password}
          autoFocus={isExisting}
        />
      )}

      {!isGuest && !isQuickLogin && isVaultAvailable() && (
        <>
          <label className="login-form-remember">
            <input type="checkbox" checked={saveVault} onChange={(event) => setSaveVault(event.target.checked)} />
            <span>Guardar mi contraseña cifrada con una clave de acceso rápido</span>
          </label>
          {saveVault && (
            <PasswordField
              id="login-vault-secret"
              label={`Clave de acceso rápido (mínimo ${MIN_VAULT_SECRET_LENGTH} caracteres)`}
              value={vaultSecret}
              onChange={setVaultSecret}
              error={errors.vaultSecret}
            />
          )}
        </>
      )}

      {!isGuest && (
        <label className="login-form-remember">
          <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
          <span>Mantener la sesión en este dispositivo</span>
        </label>
      )}

      {serverError && (
        <p className="login-form-error" role="alert">
          {serverError}
        </p>
      )}

      <AtomoBoton submit tipo="primario" texto={isGuest ? 'Entrar como invitado' : 'Iniciar sesión'} icono="lock" />
    </form>
  );
}

export default LoginForm;

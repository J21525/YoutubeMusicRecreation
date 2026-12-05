import { useState } from 'react';
import { APP_NAME } from '../config/appInfo.js';
import LoginForm from '../Components/Organisms/LoginForm.jsx';
import ProfileEditor from '../Components/Organisms/ProfileEditor.jsx';
import ProfileSelector from '../Components/Organisms/ProfileSelector.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { isConnectionInsecure } from '../utils/credentialRules.js';
import '../pages/LoginPage.css';

// Pantalla de acceso estilo Netflix. Vistas: select | existing | new | guest | edit
function LoginPage() {
  const { profiles, endReason, signIn, signInWithVault, removeVault, signInAsGuest, updateProfile, forgetProfile } = useAuth();
  const [view, setView] = useState({ name: 'select' });
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const goTo = (nextView) => {
    setError('');
    setView(nextView);
  };

  const selectedProfile =
    'accountId' in view ? profiles.find((profile) => profile.accountId === view.accountId) : null;

  // Si el perfil seleccionado ya no existe (por ejemplo, se olvidó), volvemos a la lista
  const currentName = ['existing', 'edit'].includes(view.name) && !selectedProfile ? 'select' : view.name;

  const runSignIn = async (action) => {
    setError('');
    setIsSubmitting(true);
    try {
      await action(); // al tener éxito, AppShell reemplaza esta pantalla por la app
    } catch (caught) {
      setError(caught?.message ?? 'No se pudo iniciar sesión.');
      setIsSubmitting(false);
    }
  };

  const handleSelectProfile = (profile) =>
    isEditing ? goTo({ name: 'edit', accountId: profile.accountId }) : goTo({ name: 'existing', accountId: profile.accountId });

  return (
    <div className="login-page">
      <header className="login-header">
        <span className="texto-logo">{APP_NAME}</span>
      </header>

      <main className="login-main">
        {isConnectionInsecure() && (
          <p className="login-banner login-banner-warning" role="alert">
            Esta conexión no está cifrada (HTTP): tu contraseña podría verse en la red. Usa HTTPS siempre que puedas.
          </p>
        )}
        {endReason === 'expired' && currentName === 'select' && (
          <p className="login-banner" role="status">
            Tu sesión expiró o fue rechazada por el servidor. Vuelve a iniciar sesión.
          </p>
        )}

        {currentName === 'select' && (
          <ProfileSelector
            profiles={profiles}
            isEditing={isEditing}
            onToggleEditing={() => setIsEditing((editing) => !editing)}
            onSelectProfile={handleSelectProfile}
            onAddAccount={() => goTo({ name: 'new' })}
            onSelectGuest={() => goTo({ name: 'guest' })}
          />
        )}

        {currentName === 'existing' && (
          <LoginForm
            key={selectedProfile.accountId}
            mode="existing"
            profile={selectedProfile}
            isSubmitting={isSubmitting}
            serverError={error}
            onBack={() => goTo({ name: 'select' })}
            onSubmit={(values) =>
              runSignIn(() =>
                values.vault
                  ? signInWithVault({ accountId: selectedProfile.accountId, secret: values.secret, remember: values.remember })
                  : signIn(values),
              )
            }
          />
        )}

        {currentName === 'new' && (
          <LoginForm
            mode="new"
            isSubmitting={isSubmitting}
            serverError={error}
            onBack={() => goTo({ name: 'select' })}
            onSubmit={(values) => runSignIn(() => signIn(values))}
          />
        )}

        {currentName === 'guest' && (
          <LoginForm
            mode="guest"
            isSubmitting={isSubmitting}
            serverError={error}
            onBack={() => goTo({ name: 'select' })}
            onSubmit={() => runSignIn(signInAsGuest)}
          />
        )}

        {currentName === 'edit' && (
          <ProfileEditor
            key={selectedProfile.accountId}
            profile={selectedProfile}
            onRemoveVault={() => removeVault(selectedProfile.accountId)}
            onBack={() => goTo({ name: 'select' })}
            onSave={(changes) => {
              updateProfile(selectedProfile.accountId, changes);
              goTo({ name: 'select' });
            }}
            onForget={() => {
              forgetProfile(selectedProfile.accountId);
              goTo({ name: 'select' });
            }}
          />
        )}
      </main>
    </div>
  );
}

export default LoginPage;

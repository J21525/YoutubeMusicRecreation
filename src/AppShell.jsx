import { useEffect } from 'react';
import App from './App.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AccountProviders from './context/AccountProviders.jsx';
import { useAuth } from './hooks/useAuth.js';
import { DEFAULT_SETTINGS } from './config/settingsOptions.js';
import { getAccountId } from './utils/accountStorage.js';
import { applySettingsToDocument } from './utils/settingsStorage.js';

// Puerta de entrada: sin sesión se ve el login; con sesión, la app con la configuración de ESA cuenta.
function AppShell() {
  const { session } = useAuth();

  // La pantalla de login siempre usa el aspecto por defecto, sin importar la cuenta anterior
  useEffect(() => {
    if (!session) applySettingsToDocument(DEFAULT_SETTINGS);
  }, [session]);

  if (!session) return <LoginPage />;

  return (
    <AccountProviders key={getAccountId(session.username)}>
      <App />
    </AccountProviders>
  );
}

export default AppShell;

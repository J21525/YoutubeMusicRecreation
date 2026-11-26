import SettingsProvider from './SettingsProvider.jsx';
import DataProvider from './DataProvider.jsx';
import LibraryProvider from './LibraryProvider.jsx';
import PlayerProvider from './PlayerProvider.jsx';
import PlaybackProvider from './PlaybackProvider.jsx';
import UiProvider from './UiProvider.jsx';

// Todo lo que depende de la cuenta que entró. AppShell lo monta con `key` = cuenta, así que al cambiar
// de cuenta (o cerrar sesión) todo se desmonta: se detiene el audio y se descarta la cola y la configuración.
function AccountProviders({ children }) {
  return (
    <SettingsProvider>
      <DataProvider>
        <LibraryProvider>
          <PlayerProvider>
            <PlaybackProvider>
              <UiProvider>{children}</UiProvider>
            </PlaybackProvider>
          </PlayerProvider>
        </LibraryProvider>
      </DataProvider>
    </SettingsProvider>
  );
}

export default AccountProviders;

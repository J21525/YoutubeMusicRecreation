import SettingsProvider from './SettingsProvider.jsx';
import DataProvider from './DataProvider.jsx';
import LibraryProvider from './LibraryProvider.jsx';
import PlayerProvider from './PlayerProvider.jsx';
import PlaybackProvider from './PlaybackProvider.jsx';
import UiProvider from './UiProvider.jsx';
import SharedVideoProvider from './SharedVideoProvider.jsx';
import VideoLibraryProvider from './VideoLibraryProvider.jsx';

// Todo lo que depende de la cuenta que entró. AppShell lo monta con `key` = cuenta, así que al cambiar
// de cuenta (o cerrar sesión) todo se desmonta: se detiene el audio y se descarta la cola y la configuración.
function AccountProviders({ children }) {
  return (
    <SettingsProvider>
      <DataProvider>
        <VideoLibraryProvider>
          <LibraryProvider>
            <PlayerProvider>
              <PlaybackProvider>
                <SharedVideoProvider>
                  <UiProvider>{children}</UiProvider>
                </SharedVideoProvider>
              </PlaybackProvider>
            </PlayerProvider>
          </LibraryProvider>
        </VideoLibraryProvider>
      </DataProvider>
    </SettingsProvider>
  );
}

export default AccountProviders;

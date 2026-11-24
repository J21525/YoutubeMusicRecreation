import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import SettingsProvider from './context/SettingsProvider.jsx'
import DataProvider from './context/DataProvider.jsx'
import PlayerProvider from './context/PlayerProvider.jsx'
import PlaybackProvider from './context/PlaybackProvider.jsx'
import LibraryProvider from './context/LibraryProvider.jsx'
import UiProvider from './context/UiProvider.jsx'
import ErrorBoundary from './Components/Organisms/ErrorBoundary.jsx'
import { applySettingsToDocument, readStoredSettings } from './utils/settingsStorage.js'

// Aplicamos tema y tamaños antes del primer dibujo para que no haya un "parpadeo" de colores
applySettingsToDocument(readStoredSettings())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
    <SettingsProvider>
      <DataProvider>
        <BrowserRouter>
          <LibraryProvider>
            <PlayerProvider>
              <PlaybackProvider>
                <UiProvider>
                  <App />
                </UiProvider>
              </PlaybackProvider>
            </PlayerProvider>
          </LibraryProvider>
        </BrowserRouter>
      </DataProvider>
    </SettingsProvider>
    </ErrorBoundary>
  </StrictMode>,
)

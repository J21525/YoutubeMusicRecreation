import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import AppShell from './AppShell.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import ErrorBoundary from './Components/Organisms/ErrorBoundary.jsx'
import { initAppDb } from './services/appDb.js'
import { applySettingsToDocument, readStoredSettings } from './utils/settingsStorage.js'

// Primero se abre la base de datos interna (perfiles, configuración, historial...) y luego se dibuja la app.
// Así tema y tamaños de la cuenta con sesión se aplican antes del primer dibujo, sin "parpadeo".
initAppDb().finally(() => {
  applySettingsToDocument(readStoredSettings())

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </StrictMode>,
  )
})

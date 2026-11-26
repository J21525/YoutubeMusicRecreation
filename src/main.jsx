import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import AppShell from './AppShell.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import ErrorBoundary from './Components/Organisms/ErrorBoundary.jsx'
import { applySettingsToDocument, readStoredSettings } from './utils/settingsStorage.js'

// Aplicamos tema y tamaños de la cuenta con sesión (o los de por defecto) antes del primer dibujo
// para que no haya un "parpadeo" de colores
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

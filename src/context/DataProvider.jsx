import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { buildQueryDefaults, queryClient } from '../services/queryClient.js';
import { useSettings } from '../hooks/useSettings.js';

// Conecta la caché de datos con la configuración: activar o desactivar los
// "datos precargados" cambia cuánto tiempo se reutilizan las respuestas.
function DataProvider({ children }) {
  const { settings } = useSettings();

  useEffect(() => {
    queryClient.setDefaultOptions(buildQueryDefaults(settings.useCache));
  }, [settings.useCache]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export default DataProvider;

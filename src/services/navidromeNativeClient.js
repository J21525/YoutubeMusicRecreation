import axios from 'axios';
import { getSession, invalidateSession, refreshToken } from './authStore.js';

const NATIVE_BASE_URL = '/navidrome';

export const nativeClient = axios.create({ baseURL: NATIVE_BASE_URL, timeout: 20000 });

// El token JWT sale de la sesión iniciada por la persona (ya no hay credenciales en el código)
nativeClient.interceptors.request.use((config) => {
  const session = getSession();
  if (!session) return Promise.reject(new axios.CanceledError('No active session'));
  config.headers['X-ND-Authorization'] = `Bearer ${session.token}`;
  return config;
});

nativeClient.interceptors.response.use(
  (response) => {
    // Navidrome devuelve un token renovado en este encabezado cuando el actual está por vencer
    const renewed = response.headers?.['x-nd-authorization'];
    if (typeof renewed === 'string' && renewed.startsWith('Bearer ')) refreshToken(renewed.slice(7));
    return response;
  },
  (error) => {
    if (error.response?.status === 401) invalidateSession();
    throw error;
  },
);

import axios from 'axios';
import { getSession, invalidateSession } from './authStore.js';

const API_PATH = '/navidrome/rest';
const API_VERSION = '1.16.1';
const CLIENT_NAME = 'my-music-web';

// Códigos de error de Subsonic que significan "credenciales inválidas"
const SUBSONIC_AUTH_ERRORS = [40, 41, 44];

// Parámetros de autenticación por token (u + t + s). La contraseña nunca viaja ni se guarda:
// "t" y "s" los entregó Navidrome al iniciar sesión.
const buildAuthParams = (session) => ({
  u: session.username,
  t: session.subsonicToken,
  s: session.subsonicSalt,
  v: API_VERSION,
  c: CLIENT_NAME,
  f: 'json',
});

export const navidromeClient = axios.create({ baseURL: API_PATH, timeout: 20000 });

// Los parámetros se agregan a TODAS las peticiones, leyendo la sesión del momento
navidromeClient.interceptors.request.use((config) => {
  const session = getSession();
  if (!session) return Promise.reject(new axios.CanceledError('No active session'));
  config.params = { ...buildAuthParams(session), ...config.params };
  return config;
});

// Subsonic responde 200 incluso con errores: revisamos el envoltorio para detectar sesiones inválidas
navidromeClient.interceptors.response.use(
  (response) => {
    const errorCode = response.data?.['subsonic-response']?.error?.code;
    if (SUBSONIC_AUTH_ERRORS.includes(errorCode)) invalidateSession();
    return response;
  },
  (error) => {
    if (error.response?.status === 401) invalidateSession();
    throw error;
  },
);

// Las portadas y el audio se cargan con <img>/<audio>, así que necesitamos la URL completa
const buildUrl = (endpoint, extraParams) => {
  const session = getSession();
  if (!session) return '';
  const query = new URLSearchParams({ ...buildAuthParams(session), ...extraParams });
  return `${API_PATH}/${endpoint}?${query}`;
};

export const getCoverArtUrl = (coverArtId, size = 300) =>
  coverArtId ? buildUrl('getCoverArt', { id: coverArtId, size }) : '';

// "raw" entrega el archivo original: el servidor admite peticiones por rangos (Range),
// así que el navegador descarga por partes y permite saltar a cualquier punto.
export const getStreamUrl = (songId) => buildUrl('stream', { id: songId, format: 'raw' });

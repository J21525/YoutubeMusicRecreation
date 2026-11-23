import axios from 'axios';

const NATIVE_BASE_URL = '/navidrome';

let tokenPromise = null;

const login = async () => {
  const { data } = await axios.post(`${NATIVE_BASE_URL}/auth/login`, {
    username: import.meta.env.VITE_NAVIDROME_USER,
    password: import.meta.env.VITE_NAVIDROME_PASSWORD,
  });
  return data.token;
};

// Guardamos la "promesa" para que varias peticiones simultáneas hagan un solo login
const getToken = () => {
  if (!tokenPromise) {
    tokenPromise = login().catch((error) => {
      tokenPromise = null;
      throw error;
    });
  }
  return tokenPromise;
};

export const nativeClient = axios.create({ baseURL: NATIVE_BASE_URL });

nativeClient.interceptors.request.use(async (config) => {
  config.headers['X-ND-Authorization'] = `Bearer ${await getToken()}`;
  return config;
});

// Si el token expiró (401), hacemos login de nuevo y reintentamos una vez
nativeClient.interceptors.response.use(undefined, async (error) => {
  if (error.response?.status === 401 && !error.config._retried) {
    error.config._retried = true;
    tokenPromise = null;
    return nativeClient(error.config);
  }
  throw error;
});

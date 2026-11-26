// Almacén de la sesión de Navidrome. Es un módulo simple (no un componente) para que los clientes
// HTTP puedan leer la sesión actual sin depender de React.
//
// SEGURIDAD:
// - La contraseña NUNCA se guarda aquí ni en ningún almacenamiento. Solo se guardan los
//   tokens que entrega Navidrome al iniciar sesión (JWT + token/sal de Subsonic).
// - Por defecto la sesión vive en sessionStorage (se borra al cerrar la pestaña).
//   Solo si la persona marca "Mantener sesión" se usa localStorage.

const SESSION_KEY = 'ytm-session-v1';

const getStorage = (name) => {
  try {
    return window[name];
  } catch {
    return null; // acceso bloqueado (modo privado estricto, etc.)
  }
};

const isValidSession = (value) =>
  Boolean(
    value &&
      typeof value === 'object' &&
      typeof value.username === 'string' &&
      value.username &&
      typeof value.token === 'string' &&
      typeof value.subsonicSalt === 'string' &&
      typeof value.subsonicToken === 'string',
  );

const readFrom = (storage) => {
  try {
    const parsed = JSON.parse(storage?.getItem(SESSION_KEY) ?? 'null');
    return isValidSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeTo = (storage, session) => {
  try {
    storage?.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento: la sesión dura solo mientras la página siga abierta
  }
};

const removeFrom = (storage) => {
  try {
    storage?.removeItem(SESSION_KEY);
  } catch {
    // Nada que borrar
  }
};

// "state" cambia de referencia en cada cambio: así React (useSyncExternalStore) detecta las novedades
let state = {
  session: readFrom(getStorage('sessionStorage')) ?? readFrom(getStorage('localStorage')),
  endReason: null, // 'signed_out' | 'expired' | null
};

const listeners = new Set();

const setState = (nextState) => {
  state = nextState;
  listeners.forEach((listener) => listener());
};

const persist = (session) => {
  const target = getStorage(session.remember ? 'localStorage' : 'sessionStorage');
  const other = getStorage(session.remember ? 'sessionStorage' : 'localStorage');
  removeFrom(other);
  writeTo(target, session);
};

export const getAuthState = () => state;

export const getSession = () => state.session;

export const subscribeAuth = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const startSession = (session) => {
  persist(session);
  setState({ session, endReason: null });
};

// Navidrome renueva el token JWT de forma periódica: guardamos el nuevo sin molestar a nadie
export const refreshToken = (token) => {
  if (!state.session || state.session.token === token) return;
  const session = { ...state.session, token };
  persist(session);
  state = { ...state, session };
};

export const endSession = (reason = 'signed_out') => {
  removeFrom(getStorage('sessionStorage'));
  removeFrom(getStorage('localStorage'));
  setState({ session: null, endReason: reason });
};

// Se llama cuando el servidor rechaza las credenciales o el token expiró
export const invalidateSession = () => {
  if (state.session) endSession('expired');
};

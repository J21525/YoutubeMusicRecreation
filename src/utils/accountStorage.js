import { getAuthState } from '../services/authStore.js';

// Todo lo que se guarda en este dispositivo se separa POR CUENTA: la clave lleva el usuario al final
// (por ejemplo "ytm-settings:maria"). Así cada cuenta tiene sus propios temas, tamaños y ecualizador.
export const SETTINGS_KEY = 'ytm-settings';
export const AUDIO_KEY = 'ytm-audio';
export const HISTORY_KEY = 'ytm-history';

// Navidrome no distingue mayúsculas en el usuario, así que "Maria" y "maria" son la misma cuenta
export const getAccountId = (username) => String(username ?? '').trim().toLowerCase();

export const getActiveAccountId = () => {
  const { session } = getAuthState();
  return session ? getAccountId(session.username) : null;
};

// Sin cuenta activa devuelve null: en ese caso no se lee ni se guarda nada
export const getAccountKey = (baseKey, accountId = getActiveAccountId()) =>
  accountId ? `${baseKey}:${accountId}` : null;

export const readAccountJson = (baseKey) => {
  const key = getAccountKey(baseKey);
  if (!key) return null;
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

export const writeAccountJson = (baseKey, value) => {
  const key = getAccountKey(baseKey);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento disponible: se guarda solo durante la sesión
  }
};

export const removeAccountData = (accountId) => {
  try {
    [SETTINGS_KEY, AUDIO_KEY, HISTORY_KEY].forEach((baseKey) => localStorage.removeItem(getAccountKey(baseKey, accountId)));
  } catch {
    // Nada que borrar
  }
};

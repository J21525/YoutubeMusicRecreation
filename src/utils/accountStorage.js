import { getAuthState } from '../services/authStore.js';
import { dbDelete, dbGet, dbSet, deleteImage } from '../services/appDb.js';

// Todo lo que se guarda en este dispositivo se separa POR CUENTA: la clave lleva el usuario al final
// (por ejemplo "settings:maria") en la base de datos interna (appDb.js). Así cada cuenta tiene sus propios temas, tamaños y ecualizador.
export const SETTINGS_KEY = 'settings';
export const AUDIO_KEY = 'audio';
export const HISTORY_KEY = 'history';
export const ACTIVITY_KEY = 'activity';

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
  return key ? dbGet(key) : null;
};

export const writeAccountJson = (baseKey, value) => {
  const key = getAccountKey(baseKey);
  if (key) dbSet(key, value);
};

// Borra todo lo local de una cuenta: configuración, historial, clave cifrada e imágenes propias
export const removeAccountData = (accountId) => {
  [SETTINGS_KEY, AUDIO_KEY, HISTORY_KEY, ACTIVITY_KEY, 'vault'].forEach((baseKey) => dbDelete(`${baseKey}:${accountId}`));
  deleteImage(`banner:${accountId}`);
  deleteImage(`wallpaper:${accountId}`);
};

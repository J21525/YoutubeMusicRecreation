import { dbDelete, dbGet, dbSet } from '../services/appDb.js';
import { createGuard } from './loginGuard.js';

// "Clave de acceso rápido": guarda la contraseña de Navidrome CIFRADA en la base de datos interna, para
// entrar luego con una clave corta en vez de la contraseña completa. Es opcional.
//
// SEGURIDAD: la contraseña nunca se guarda en claro. Se cifra con AES-256-GCM usando una llave derivada de
// la clave rápida con PBKDF2 (250 000 vueltas, sal propia). Es más débil que escribir la contraseña: quien
// copie la base de datos del dispositivo puede intentar adivinar la clave, por eso se exige una clave larga.
// Requiere HTTPS o localhost (el navegador no ofrece criptografía en conexiones HTTP).

export const MIN_VAULT_SECRET_LENGTH = 6;
const ITERATIONS = 250_000;
const vaultGuard = createGuard('ytm-vault-guard');

export const isVaultAvailable = () => typeof crypto !== 'undefined' && Boolean(crypto.subtle);

const vaultKey = (accountId) => `vault:${accountId}`;
const encoder = new TextEncoder();

const toBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

const deriveKey = async (secret, salt) => {
  const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
};

export const hasVault = (accountId) => dbGet(vaultKey(accountId)) !== null;

export const clearVault = (accountId) => dbDelete(vaultKey(accountId));

export const saveToVault = async (accountId, password, secret) => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(secret, salt);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(password));
  dbSet(vaultKey(accountId), { salt: toBase64(salt), iv: toBase64(iv), data: toBase64(data) });
};

// Devuelve la contraseña, o lanza un error con code 'locked' | 'bad_secret'
export const openVault = async (accountId, secret) => {
  const lockMs = vaultGuard.getLockRemainingMs();
  if (lockMs > 0) {
    throw Object.assign(new Error(`Demasiados intentos. Espera ${Math.ceil(lockMs / 1000)} s.`), { code: 'locked' });
  }
  const stored = dbGet(vaultKey(accountId));
  try {
    if (!stored) throw new Error('empty');
    const key = await deriveKey(secret, fromBase64(stored.salt));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(stored.iv) }, key, fromBase64(stored.data));
    vaultGuard.reset();
    return new TextDecoder().decode(plain);
  } catch {
    vaultGuard.registerFailedAttempt();
    throw Object.assign(new Error('Clave de acceso rápido incorrecta.'), { code: 'bad_secret' });
  }
};

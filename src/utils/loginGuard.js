// Freno de intentos fallidos en este dispositivo. Es una barrera de cortesía (no sustituye
// la protección del servidor): tras 5 fallos seguidos bloquea el formulario con tiempos crecientes.

const STORAGE_KEY = 'ytm-login-guard';
const FREE_ATTEMPTS = 5;
const BASE_LOCK_MS = 30_000;
const MAX_LOCK_MS = 15 * 60_000;

const read = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return {
      failures: Number.isFinite(stored.failures) ? stored.failures : 0,
      lockedUntil: Number.isFinite(stored.lockedUntil) ? stored.lockedUntil : 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
};

const write = (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Sin almacenamiento: el freno funciona solo hasta recargar la página
  }
};

export const getLockRemainingMs = () => Math.max(0, read().lockedUntil - Date.now());

export const registerFailedAttempt = () => {
  const { failures } = read();
  const nextFailures = failures + 1;
  const extra = nextFailures - FREE_ATTEMPTS;
  const lockMs = extra >= 0 ? Math.min(BASE_LOCK_MS * 2 ** extra, MAX_LOCK_MS) : 0;
  write({ failures: nextFailures, lockedUntil: lockMs ? Date.now() + lockMs : 0 });
  return lockMs;
};

export const resetLoginGuard = () => write({ failures: 0, lockedUntil: 0 });

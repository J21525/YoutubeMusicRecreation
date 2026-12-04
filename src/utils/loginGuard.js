// Freno de intentos fallidos en este dispositivo. Es una barrera de cortesía (no sustituye
// la protección del servidor): tras 5 fallos seguidos bloquea con tiempos crecientes.
// Se usa para la contraseña de Navidrome y, por separado, para la clave de acceso rápido.

const FREE_ATTEMPTS = 5;
const BASE_LOCK_MS = 30_000;
const MAX_LOCK_MS = 15 * 60_000;

export const createGuard = (storageKey) => {
  const read = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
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
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Sin almacenamiento: el freno funciona solo hasta recargar la página
    }
  };

  return {
    getLockRemainingMs: () => Math.max(0, read().lockedUntil - Date.now()),
    registerFailedAttempt: () => {
      const nextFailures = read().failures + 1;
      const extra = nextFailures - FREE_ATTEMPTS;
      const lockMs = extra >= 0 ? Math.min(BASE_LOCK_MS * 2 ** extra, MAX_LOCK_MS) : 0;
      write({ failures: nextFailures, lockedUntil: lockMs ? Date.now() + lockMs : 0 });
      return lockMs;
    },
    reset: () => write({ failures: 0, lockedUntil: 0 }),
  };
};

const loginGuard = createGuard('ytm-login-guard');
export const getLockRemainingMs = loginGuard.getLockRemainingMs;
export const registerFailedAttempt = loginGuard.registerFailedAttempt;
export const resetLoginGuard = loginGuard.reset;

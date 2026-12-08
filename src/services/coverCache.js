import { getCoverBlob, putCoverBlob } from './appDb.js';

// Caché local de portadas. La URL de una portada lleva el token de la sesión (cambia en cada inicio de sesión), así que
// el caché del navegador no la reutiliza. Aquí se guarda por una clave ESTABLE (id + tamaño) en la base de datos interna:
// la misma portada se descarga de Navidrome una sola vez, aunque cierres sesión, recargues o vuelvas otro día.

const MAX_PARALLEL = 6;
const objectUrls = new Map(); // clave → URL local ya creada
const inFlight = new Map(); // clave → promesa en curso
const waiting = [];
let running = 0;

const stableKey = (url) => {
  try {
    const parsed = new URL(url, window.location.origin);
    if (!parsed.pathname.endsWith('/getCoverArt')) return null;
    return `${parsed.searchParams.get('id')}@${parsed.searchParams.get('size') ?? 0}`;
  } catch {
    return null;
  }
};

// Limita las descargas simultáneas para no saturar al servidor ni a la conexión
const schedule = (task) =>
  new Promise((resolve, reject) => {
    const run = () => {
      running += 1;
      task()
        .then(resolve, reject)
        .finally(() => {
          running -= 1;
          waiting.shift()?.();
        });
    };
    if (running < MAX_PARALLEL) run();
    else waiting.push(run);
  });

const load = async (url, key) => {
  const stored = await getCoverBlob(key);
  if (stored) return URL.createObjectURL(stored);
  const blob = await schedule(async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Portada no disponible (${response.status})`);
    return response.blob();
  });
  putCoverBlob(key, blob);
  return URL.createObjectURL(blob);
};

// Devuelve una URL lista para un <img>. Si algo falla, devuelve la URL original (la imagen se pide de forma normal).
export const getCachedCoverUrl = (url) => {
  const key = stableKey(url);
  if (!key) return Promise.resolve(url);
  if (objectUrls.has(key)) return Promise.resolve(objectUrls.get(key));
  if (!inFlight.has(key)) {
    inFlight.set(
      key,
      load(url, key)
        .then((local) => {
          objectUrls.set(key, local);
          return local;
        })
        .catch(() => url)
        .finally(() => inFlight.delete(key)),
    );
  }
  return inFlight.get(key);
};

export const isCoverUrl = (url) => stableKey(url) !== null;

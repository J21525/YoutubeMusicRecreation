// Base de datos interna de la aplicación (IndexedDB) para guardar, en el navegador de cada dispositivo:
// perfiles, configuración por cuenta, historial de escucha, claves cifradas e imágenes propias.
//
// Cómo funciona: al arrancar, initAppDb() carga TODO en memoria. Las lecturas son instantáneas
// (síncronas) y cada escritura actualiza la memoria y se guarda en segundo plano en IndexedDB.
// Si el navegador no permite IndexedDB, los datos de texto pasan a localStorage (las imágenes
// propias entonces solo duran la sesión).
//
// Almacenes:
//   kv      clave → valor JSON   (ej. "settings:maria", "profiles", "history:maria", "vault:maria")
//   images  id → Blob            (ej. "banner:maria", "wallpaper:maria", "vthumb:Artista/Álbum/Video.mp4")
//   covers  id → Blob            (portadas de Navidrome en caché local; se piden bajo demanda)

const DB_NAME = 'music-app-db';
const DB_VERSION = 2;
const FALLBACK_PREFIX = 'ytm-db:';

const memory = new Map();
const imageUrls = new Map();
const fallbackImages = new Map();
let db = null;

const requestToPromise = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const openDb = () =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('kv')) database.createObjectStore('kv', { keyPath: 'key' });
      if (!database.objectStoreNames.contains('images')) database.createObjectStore('images', { keyPath: 'id' });
      // Versión 2: copia local de las portadas descargadas de Navidrome (se leen una a una, no se cargan todas al inicio)
      if (!database.objectStoreNames.contains('covers')) {
        database.createObjectStore('covers', { keyPath: 'id' }).createIndex('savedAt', 'savedAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB blocked'));
  });

const store = (name, mode) => db.transaction(name, mode).objectStore(name);

/* ---------- Migración desde la versión anterior (localStorage) ---------- */

const LEGACY_PREFIXES = ['ytm-settings:', 'ytm-audio:', 'ytm-history:'];

const migrateLegacy = () => {
  try {
    const legacyProfiles = localStorage.getItem('ytm-profiles-v1');
    if (legacyProfiles && !memory.has('profiles')) {
      dbSet('profiles', JSON.parse(legacyProfiles));
    }
    localStorage.removeItem('ytm-profiles-v1');

    Object.keys(localStorage)
      .filter((key) => LEGACY_PREFIXES.some((prefix) => key.startsWith(prefix)))
      .forEach((key) => {
        const [base, accountId] = key.split(':');
        const newKey = `${base.replace('ytm-', '')}:${accountId}`;
        if (!memory.has(newKey)) dbSet(newKey, JSON.parse(localStorage.getItem(key)));
        localStorage.removeItem(key);
      });
  } catch {
    // Si algo está dañado simplemente no se migra
  }
};

/* ---------- Inicio ---------- */

export const initAppDb = async () => {
  try {
    db = await openDb();
    const rows = await requestToPromise(store('kv', 'readonly').getAll());
    rows.forEach((row) => memory.set(row.key, row.value));
    const images = await requestToPromise(store('images', 'readonly').getAll());
    images.forEach((row) => imageUrls.set(row.id, URL.createObjectURL(row.blob)));
  } catch {
    db = null;
    Object.keys(localStorage)
      .filter((key) => key.startsWith(FALLBACK_PREFIX))
      .forEach((key) => {
        try {
          memory.set(key.slice(FALLBACK_PREFIX.length), JSON.parse(localStorage.getItem(key)));
        } catch {
          // Entrada dañada: se ignora
        }
      });
  }
  migrateLegacy();
};

export const isAppDbPersistent = () => db !== null;

/* ---------- Texto / JSON ---------- */

export const dbGet = (key) => memory.get(key) ?? null;

export const dbSet = (key, value) => {
  memory.set(key, value);
  if (db) {
    requestToPromise(store('kv', 'readwrite').put({ key, value })).catch((error) =>
      console.error('appDb write failed', error),
    );
  } else {
    try {
      localStorage.setItem(FALLBACK_PREFIX + key, JSON.stringify(value));
    } catch {
      // Sin espacio: los datos viven solo en memoria
    }
  }
};

export const dbDelete = (key) => {
  memory.delete(key);
  if (db) {
    requestToPromise(store('kv', 'readwrite').delete(key)).catch(() => {});
  } else {
    try {
      localStorage.removeItem(FALLBACK_PREFIX + key);
    } catch {
      // Nada que borrar
    }
  }
};

/* ---------- Imágenes propias ---------- */

export const getImageUrl = (id) => imageUrls.get(id) ?? null;

export const saveImage = async (id, blob) => {
  const previous = imageUrls.get(id);
  if (previous) URL.revokeObjectURL(previous);
  imageUrls.set(id, URL.createObjectURL(blob));
  if (db) await requestToPromise(store('images', 'readwrite').put({ id, blob }));
  else fallbackImages.set(id, blob);
  return imageUrls.get(id);
};

export const deleteImage = async (id) => {
  const previous = imageUrls.get(id);
  if (previous) URL.revokeObjectURL(previous);
  imageUrls.delete(id);
  fallbackImages.delete(id);
  if (db) await requestToPromise(store('images', 'readwrite').delete(id)).catch(() => {});
};

/* ---------- Caché de portadas ---------- */

const MAX_COVERS = 2500;
const EVICT_COUNT = 300;

export const getCoverBlob = async (id) => {
  if (!db) return null;
  try {
    const row = await requestToPromise(store('covers', 'readonly').get(id));
    return row?.blob ?? null;
  } catch {
    return null;
  }
};

// Al pasar el máximo se borran las portadas guardadas hace más tiempo
const evictOldCovers = async () => {
  const total = await requestToPromise(store('covers', 'readonly').count());
  if (total <= MAX_COVERS) return;
  const oldKeys = [];
  await new Promise((resolve) => {
    const request = store('covers', 'readonly').index('savedAt').openKeyCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor || oldKeys.length >= EVICT_COUNT) {
        resolve();
        return;
      }
      oldKeys.push(cursor.primaryKey);
      cursor.continue();
    };
    request.onerror = () => resolve();
  });
  const covers = store('covers', 'readwrite');
  oldKeys.forEach((key) => covers.delete(key));
};

export const putCoverBlob = async (id, blob) => {
  if (!db) return;
  try {
    await requestToPromise(store('covers', 'readwrite').put({ id, blob, savedAt: Date.now() }));
    await evictOldCovers();
  } catch {
    // Sin espacio o sin permiso: simplemente no se guarda
  }
};

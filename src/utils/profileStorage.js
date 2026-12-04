import { DEFAULT_AVATAR_ID } from '../config/authConfig.js';
import { isValidAvatarId } from '../config/avatarOptions.js';
import { dbGet, dbSet } from '../services/appDb.js';

// Perfiles (nombre e imagen) de las cuentas que han entrado en este dispositivo.
// Solo contiene datos de presentación: NUNCA contraseñas ni tokens.
const PROFILES_KEY = 'profiles';

const CUSTOM_IMAGE_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

const sanitizeProfile = (value) => {
  if (!value || typeof value !== 'object') return null;
  const { accountId, username, displayName, avatarId, customImage, lastLoginAt, bio, color, bannerImageId } = value;
  if (typeof accountId !== 'string' || !accountId || typeof username !== 'string' || !username) return null;
  return {
    accountId,
    username,
    displayName: typeof displayName === 'string' && displayName.trim() ? displayName.trim().slice(0, 24) : username,
    avatarId: isValidAvatarId(avatarId) ? avatarId : DEFAULT_AVATAR_ID,
    // Solo se aceptan imágenes JPEG generadas por esta app (data URL), nunca direcciones externas
    customImage: typeof customImage === 'string' && CUSTOM_IMAGE_PATTERN.test(customImage) ? customImage : null,
    lastLoginAt: Number.isFinite(lastLoginAt) ? lastLoginAt : 0,
    bio: typeof bio === 'string' ? bio.slice(0, 120) : '',
    color: typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : null,
    bannerImageId: typeof bannerImageId === 'string' ? bannerImageId : null,
  };
};

export const readProfiles = () => {
  const stored = dbGet(PROFILES_KEY);
  return Array.isArray(stored) ? stored.map(sanitizeProfile).filter(Boolean) : [];
};

export const saveProfiles = (profiles) => dbSet(PROFILES_KEY, profiles);

// Reduce una foto elegida por la persona a un JPEG cuadrado de 160 px. Se guarda solo en este dispositivo.
export const imageFileToAvatar = (file) =>
  new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
      reject(new Error('Elige una imagen PNG, JPG, WEBP o GIF.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('La imagen no puede pesar más de 5 MB.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const size = 160;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const side = Math.min(image.width, image.height);
      canvas
        .getContext('2d')
        .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen.'));
    };
    image.src = objectUrl;
  });

// Reduce una imagen grande (banner, fondo de pantalla) a un JPEG liviano para guardarlo en la base interna
export const imageFileToBlob = (file, maxSide = 1600) =>
  new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
      reject(new Error('Elige una imagen PNG, JPG, WEBP o GIF.'));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error('La imagen no puede pesar más de 12 MB.'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo procesar la imagen.'))), 'image/jpeg', 0.82);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen.'));
    };
    image.src = objectUrl;
  });

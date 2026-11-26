import { DEFAULT_AVATAR_ID } from '../config/authConfig.js';
import { isValidAvatarId } from '../config/avatarOptions.js';

// Perfiles (nombre e imagen) de las cuentas que han entrado en este dispositivo.
// Solo contiene datos de presentación: NUNCA contraseñas ni tokens.
const PROFILES_KEY = 'ytm-profiles-v1';

const CUSTOM_IMAGE_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

const sanitizeProfile = (value) => {
  if (!value || typeof value !== 'object') return null;
  const { accountId, username, displayName, avatarId, customImage, lastLoginAt } = value;
  if (typeof accountId !== 'string' || !accountId || typeof username !== 'string' || !username) return null;
  return {
    accountId,
    username,
    displayName: typeof displayName === 'string' && displayName.trim() ? displayName.trim().slice(0, 24) : username,
    avatarId: isValidAvatarId(avatarId) ? avatarId : DEFAULT_AVATAR_ID,
    // Solo se aceptan imágenes JPEG generadas por esta app (data URL), nunca direcciones externas
    customImage: typeof customImage === 'string' && CUSTOM_IMAGE_PATTERN.test(customImage) ? customImage : null,
    lastLoginAt: Number.isFinite(lastLoginAt) ? lastLoginAt : 0,
  };
};

export const readProfiles = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(PROFILES_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.map(sanitizeProfile).filter(Boolean) : [];
  } catch {
    return [];
  }
};

export const saveProfiles = (profiles) => {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Sin almacenamiento: los perfiles duran solo la sesión
  }
};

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

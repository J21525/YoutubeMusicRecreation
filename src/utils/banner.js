import { getImageUrl } from '../services/appDb.js';
import { WALLPAPERS, wallpaperToCss } from '../config/wallpapers.js';

// Valor CSS de un banner de perfil: un dibujo incluido ("builtin:aurora") o una foto propia guardada en la base interna
export const bannerCss = (bannerId) => {
  if (!bannerId) return null;
  if (bannerId.startsWith('builtin:')) {
    const wallpaper = WALLPAPERS.find((item) => item.id === bannerId.slice(8));
    return wallpaper ? wallpaperToCss(wallpaper) : null;
  }
  const url = getImageUrl(bannerId);
  return url ? `url("${url}")` : null;
};

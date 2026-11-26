// Imágenes de perfil predeterminadas. Son ilustraciones originales (ver avatarArt.jsx), así que no
// tienen derechos de autor ni dependen de archivos externos.
//
// Además, cualquier foto que pongas en src/assets/avatars/ aparece sola en el grupo «Fotos»
// (ver el README de esa carpeta). Así puedes usar fotos reales con licencia libre sin tocar código.

const ILLUSTRATED_GROUPS = [
  {
    id: 'genres',
    label: 'Estilos musicales',
    avatars: [
      { id: 'rock', label: 'Rock', from: '#ef4444', to: '#7f1d1d' },
      { id: 'pop', label: 'Pop', from: '#f472b6', to: '#7e22ce' },
      { id: 'jazz', label: 'Jazz', from: '#f59e0b', to: '#78350f' },
      { id: 'classical', label: 'Clásica', from: '#a8a29e', to: '#44403c' },
      { id: 'electronic', label: 'Electrónica', from: '#06b6d4', to: '#4338ca' },
      { id: 'hiphop', label: 'Hip-hop', from: '#64748b', to: '#0f172a' },
      { id: 'latin', label: 'Latino', from: '#fb923c', to: '#be123c' },
      { id: 'country', label: 'Country', from: '#fbbf24', to: '#9a3412' },
      { id: 'metal', label: 'Metal', from: '#52525b', to: '#09090b' },
      { id: 'piano', label: 'Piano', from: '#475569', to: '#1e293b' },
    ],
  },
  {
    id: 'singers',
    label: 'Cantantes y artistas',
    avatars: [
      { id: 'singer', label: 'Cantante', from: '#d946ef', to: '#4c1d95' },
      { id: 'rockstar', label: 'Estrella de rock', from: '#f43f5e', to: '#431407' },
      { id: 'diva', label: 'Diva', from: '#fb7185', to: '#831843' },
      { id: 'dj', label: 'DJ', from: '#22d3ee', to: '#1e1b4b' },
      { id: 'choir', label: 'Coro', from: '#a78bfa', to: '#312e81' },
    ],
  },
  {
    id: 'others',
    label: 'Objetos y sonido',
    avatars: [
      { id: 'headphones', label: 'Audífonos', from: '#3b82f6', to: '#1e3a8a' },
      { id: 'vinyl', label: 'Vinilo', from: '#f97316', to: '#7c2d12' },
      { id: 'cassette', label: 'Casete', from: '#14b8a6', to: '#134e4a' },
      { id: 'note', label: 'Nota', from: '#10b981', to: '#064e3b' },
      { id: 'equalizer', label: 'Ecualizador', from: '#8b5cf6', to: '#1e1b4b' },
      { id: 'mic', label: 'Micrófono', from: '#ec4899', to: '#500724' },
      { id: 'speaker', label: 'Altavoz', from: '#6366f1', to: '#0f172a' },
    ],
  },
];

// Fotos que la persona puso en src/assets/avatars/ (Vite las encuentra al compilar)
const photoModules = import.meta.glob('../assets/avatars/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const toLabel = (path) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return name.charAt(0).toUpperCase() + name.slice(1);
};

const PHOTO_AVATARS = Object.entries(photoModules)
  .map(([path, src]) => ({ id: `photo:${path.split('/').pop()}`, label: toLabel(path), src }))
  .sort((a, b) => a.label.localeCompare(b.label));

export const AVATAR_GROUPS = [
  ...(PHOTO_AVATARS.length > 0 ? [{ id: 'photos', label: 'Fotos', avatars: PHOTO_AVATARS }] : []),
  ...ILLUSTRATED_GROUPS,
];

// El invitado tiene su propia imagen, que no se puede elegir
export const GUEST_AVATAR = { id: 'guest', label: 'Invitado', from: '#52525b', to: '#18181b' };

const ALL_AVATARS = [...AVATAR_GROUPS.flatMap((group) => group.avatars), GUEST_AVATAR];

export const findAvatar = (avatarId) =>
  ALL_AVATARS.find((avatar) => avatar.id === avatarId) ?? ALL_AVATARS.find((avatar) => avatar.id === 'headphones');

export const isValidAvatarId = (avatarId) => ALL_AVATARS.some((avatar) => avatar.id === avatarId);

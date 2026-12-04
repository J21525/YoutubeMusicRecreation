// Cuenta de invitado: sus credenciales están fijas y no se pueden editar desde la interfaz.
// (Son públicas por diseño: cualquiera que abra la web puede entrar como invitado.)
export const GUEST_CREDENTIALS = Object.freeze({ username: 'guess', password: 'defaultpass' });

export const GUEST_PROFILE = Object.freeze({
  accountId: 'guess',
  username: GUEST_CREDENTIALS.username,
  displayName: 'Invitado',
  avatarId: 'guest',
  customImage: null,
  bio: '',
  color: null,
  bannerImageId: null,
  isGuest: true,
});

// Máximo de perfiles guardados en un mismo dispositivo (sin contar al invitado)
export const MAX_PROFILES = 5;
export const DEFAULT_AVATAR_ID = 'headphones';

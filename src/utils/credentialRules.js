// Validación de lo que se escribe en el formulario (antes de enviarlo al servidor)

const MAX_USERNAME_LENGTH = 64;
const MAX_PASSWORD_LENGTH = 256;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

export const validateUsername = (value) => {
  const username = value.trim();
  if (!username) return 'Escribe tu usuario.';
  if (username.length > MAX_USERNAME_LENGTH) return `El usuario no puede pasar de ${MAX_USERNAME_LENGTH} caracteres.`;
  if (CONTROL_CHARACTERS.test(username)) return 'El usuario contiene caracteres no válidos.';
  return '';
};

// La contraseña no se recorta: los espacios pueden ser parte de ella
export const validatePassword = (value) => {
  if (!value) return 'Escribe tu contraseña.';
  if (value.length > MAX_PASSWORD_LENGTH) return `La contraseña no puede pasar de ${MAX_PASSWORD_LENGTH} caracteres.`;
  return '';
};

export const validateDisplayName = (value) => {
  const name = value.trim();
  if (name.length > 24) return 'El nombre no puede pasar de 24 caracteres.';
  if (CONTROL_CHARACTERS.test(name)) return 'El nombre contiene caracteres no válidos.';
  return '';
};

// Una conexión sin cifrar expone la contraseña en la red: avisamos (localhost se considera seguro)
export const isConnectionInsecure = () =>
  typeof window !== 'undefined' &&
  !window.isSecureContext &&
  !['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

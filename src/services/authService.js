import axios from 'axios';
import md5 from 'md5';

const LOGIN_URL = '/navidrome/auth/login';

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AuthError';
    this.code = code; // 'bad_credentials' | 'rate_limited' | 'network' | 'server' | 'invalid_response'
  }
}

const createSalt = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join('');

// Inicia sesión en Navidrome. La contraseña se envía UNA vez (POST con cuerpo JSON, nunca en la URL)
// y se descarta: lo que se guarda son los tokens que devuelve el servidor.
export const requestLogin = async (username, password) => {
  try {
    const { data } = await axios.post(LOGIN_URL, { username, password }, { timeout: 15000 });
    if (!data?.token) throw new AuthError('invalid_response', 'Respuesta inesperada del servidor.');

    // Navidrome entrega sal y token de Subsonic ya calculados. Si una versión antigua no lo hace,
    // se derivan aquí con una sal nueva (la contraseña sigue sin guardarse).
    let subsonicSalt = data.subsonicSalt;
    let subsonicToken = data.subsonicToken;
    if (!subsonicSalt || !subsonicToken) {
      subsonicSalt = createSalt();
      subsonicToken = md5(password + subsonicSalt);
    }

    return {
      username: data.username ?? username,
      userId: data.id ?? null,
      serverName: data.name ?? null,
      token: data.token,
      subsonicSalt,
      subsonicToken,
    };
  } catch (error) {
    if (error instanceof AuthError) throw error;
    const status = error.response?.status;
    // Mensaje único para usuario o contraseña incorrectos: no revela cuál de los dos falló
    if (status === 401 || status === 403) {
      throw new AuthError('bad_credentials', 'Usuario o contraseña incorrectos.');
    }
    if (status === 429) throw new AuthError('rate_limited', 'Demasiados intentos. Espera unos minutos.');
    if (!error.response) {
      throw new AuthError('network', 'No se pudo conectar con el servidor de Navidrome.');
    }
    throw new AuthError('server', `El servidor respondió con un error (${status}).`);
  }
};

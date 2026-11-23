import axios from 'axios';
import md5 from 'md5';

const API_PATH = '/navidrome/rest';

// Se genera una sola vez: así las URLs de las imágenes no cambian en cada render
const buildAuthParams = () => {
  const salt = Math.random().toString(36).slice(2, 10);
  return {
    u: import.meta.env.VITE_NAVIDROME_USER,
    t: md5(import.meta.env.VITE_NAVIDROME_PASSWORD + salt),
    s: salt,
    v: '1.16.1',
    c: 'my-music-web',
    f: 'json',
  };
};

const authParams = buildAuthParams();

export const navidromeClient = axios.create({
  baseURL: API_PATH,
  params: authParams, // se agrega a TODAS las peticiones
});

// Las portadas se cargan con <img src="...">, así que necesitamos la URL completa
export const getCoverArtUrl = (coverArtId, size = 300) => {
  if (!coverArtId) return '';
  const query = new URLSearchParams({ ...authParams, id: coverArtId, size });
  return `${API_PATH}/getCoverArt?${query}`;
};

export const getStreamUrl = (songId) => {
  const query = new URLSearchParams({ ...authParams, id: songId, format: 'raw' });
  return `${API_PATH}/stream?${query}`;
};

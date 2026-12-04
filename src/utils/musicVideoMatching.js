// Emparejado entre canciones y archivos de video por NOMBRE.
//
// Formato:  Artista - Título.mp4              (obligatorio: " - " con espacios)
//           Artista - Título [offset=23.5].mp4  (etiquetas opcionales entre corchetes)
//
// Etiquetas:  offset=N  segundos del video que corresponden al instante 0 del audio (ver sincronía)
//             rate=N    velocidad del video respecto al audio (1 = igual; 1.107 = el video va 10,7 % más rápido)
//             loop      el video se repite en bucle (para clips cortos)
//
// Mayúsculas, tildes y signos de puntuación no importan: "George Harrison - Give Me Love (Give Me Peace on Earth).mp4"
// y "george harrison - give me love give me peace on earth.mp4" son el mismo nombre.

const NOISE_REMASTER = /[([]?\s*(\d{4}\s+)?remaster(ed)?(\s+\d{4})?\s*[)\]]?/gi;

const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Dos variantes del título: completo (con paréntesis) y sin lo que va entre paréntesis
const titleVariants = (title) => {
  const clean = String(title ?? '').replace(NOISE_REMASTER, ' ').replace(/\s[-–—]\s*$/, '');
  const full = normalize(clean);
  const short = normalize(clean.replace(/[([][^)\]]*[)\]]/g, ' '));
  return [...new Set([full, short].filter(Boolean))];
};

const parseNumber = (text) => {
  const value = Number.parseFloat(String(text).replace(',', '.'));
  return Number.isFinite(value) ? value : null;
};

const parseTags = (baseName) => {
  const tags = { offset: 0, rate: 1, loop: false };
  [...baseName.matchAll(/\[([^\]]+)\]/g)].forEach((match) => {
    match[1].split(/[,;\s]+/).forEach((token) => {
      const [key, value] = token.toLowerCase().split('=');
      if (key === 'loop') tags.loop = true;
      if (key === 'offset' && parseNumber(value) !== null) tags.offset = parseNumber(value);
      if (key === 'rate' && parseNumber(value) > 0) tags.rate = parseNumber(value);
    });
  });
  return tags;
};

// Convierte la lista de archivos [{ name }] en un índice de búsqueda
export const buildVideoIndex = (files, baseUrl) => {
  const index = new Map();
  files.forEach(({ name }) => {
    const baseName = name.replace(/\.[^.]+$/, '');
    const tags = parseTags(baseName);
    const clean = baseName.replace(/\s*\[[^\]]*\]/g, '').trim();
    const [artistPart, ...rest] = clean.split(/\s[-–—]\s/);
    const hasArtist = rest.length > 0;
    const artist = hasArtist ? normalize(artistPart) : '';
    const title = hasArtist ? rest.join(' - ') : clean;

    const entry = { name, url: `${baseUrl}/${encodeURIComponent(name)}`, ...tags };
    titleVariants(title).forEach((variant) => {
      const key = `${artist}|${variant}`;
      if (!index.has(key)) index.set(key, entry);
    });
  });
  return index;
};

// Busca el video de una pista: primero "artista|título completo", luego sin paréntesis, y al final solo por título
export const findVideo = (index, track) => {
  if (!index || index.size === 0 || !track) return null;
  const artist = normalize(track.artist);
  const titles = titleVariants(track.title);
  for (const title of titles) {
    const hit = index.get(`${artist}|${title}`);
    if (hit) return hit;
  }
  for (const title of titles) {
    const hit = index.get(`|${title}`);
    if (hit) return hit;
  }
  return null;
};

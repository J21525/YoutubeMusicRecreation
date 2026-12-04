// Emparejado entre canciones y archivos de video por NOMBRE.
//
// Formato:  Artista - Título.mp4
//           Artista - Título [year=1973].mp4                 (solo si la pista tiene ESE año)
//           Artista - Título [album=Nombre del álbum].mp4    (solo si la pista es de ESE álbum)
//           Artista - Título [offset=9][loop].mp4            (ajustes de reproducción)
//
// Etiquetas (una por corchete, o varias separadas por ";"):
//   year=N     la pista debe tener ese año        album=...  la pista debe ser de ese álbum
//   offset=N   segundos del video que corresponden al instante 0 del audio
//   rate=N     velocidad del video respecto al audio (1 = igual)
//   loop       el video se repite en bucle
// Un corchete que NO sea una etiqueta conocida (por ejemplo "[Take 18]") se toma como parte del título.
//
// MODO EXACTO (el predeterminado): artista y título deben ser IGUALES al de Navidrome, incluyendo lo que va entre
// paréntesis y textos como "Remastered 2014", "Take 18" o "2024 Mix". Solo se ignoran mayúsculas, tildes y signos
// de puntuación (que los nombres de archivo no siempre admiten). Así dos versiones con nombres distintos nunca se confunden.
// MODO FLEXIBLE: además ignora "remaster", prueba el título sin paréntesis y acepta archivos sin artista.

const REMASTER_NOISE = /[([]?\s*(\d{4}\s+)?remaster(ed)?(\s+\d{4})?\s*[)\]]?/gi;
const KNOWN_TAGS = ['year', 'album', 'offset', 'rate', 'loop'];

const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Variantes más permisivas del título (solo modo flexible)
const looseTitleVariants = (title) => {
  const clean = String(title ?? '').replace(REMASTER_NOISE, ' ').replace(/\s[-–—]\s*$/, '');
  return [...new Set([normalize(clean), normalize(clean.replace(/[([][^)\]]*[)\]]/g, ' '))].filter(Boolean))];
};

const parseNumber = (text) => {
  const value = Number.parseFloat(String(text).replace(',', '.'));
  return Number.isFinite(value) ? value : null;
};

// Separa el nombre en { cleanName, tags }, dejando en el nombre los corchetes que no son etiquetas
const extractTags = (baseName) => {
  const tags = { offset: 0, rate: 1, loop: false, year: null, album: null };
  const cleanName = baseName.replace(/\s*\[([^\]]*)\]/g, (whole, content) => {
    const tokens = content.split(';').map((token) => token.trim()).filter(Boolean);
    const parsed = tokens.map((token) => {
      const separator = token.indexOf('=');
      return separator === -1
        ? { key: token.toLowerCase(), value: '' }
        : { key: token.slice(0, separator).trim().toLowerCase(), value: token.slice(separator + 1).trim() };
    });
    if (parsed.length === 0 || !parsed.every(({ key }) => KNOWN_TAGS.includes(key))) return whole; // es parte del título

    parsed.forEach(({ key, value }) => {
      if (key === 'loop') tags.loop = true;
      if (key === 'offset' && parseNumber(value) !== null) tags.offset = parseNumber(value);
      if (key === 'rate' && parseNumber(value) > 0) tags.rate = parseNumber(value);
      if (key === 'year' && parseNumber(value) !== null) tags.year = Math.round(parseNumber(value));
      if (key === 'album' && value) tags.album = normalize(value);
    });
    return '';
  });
  return { cleanName: cleanName.trim(), tags };
};

const addTo = (map, key, entry) => map.set(key, [...(map.get(key) ?? []), entry]);

// Convierte la lista de archivos [{ name }] en un índice de búsqueda: { exact, loose, size }
export const buildVideoIndex = (files, baseUrl) => {
  const exact = new Map();
  const loose = new Map();

  files.forEach(({ name }) => {
    const { cleanName, tags } = extractTags(name.replace(/\.[^.]+$/, ''));
    const [artistPart, ...rest] = cleanName.split(/\s[-–—]\s/);
    const hasArtist = rest.length > 0;
    const artist = hasArtist ? normalize(artistPart) : '';
    const title = hasArtist ? rest.join(' - ') : cleanName;
    const entry = { name, url: `${baseUrl}/${encodeURIComponent(name)}`, hasArtist, ...tags };

    // Exacto: solo archivos con artista y título completos
    if (hasArtist) addTo(exact, `${artist}|${normalize(title)}`, entry);
    // Flexible: variantes del título, y también archivos sin artista
    looseTitleVariants(title).forEach((variant) => addTo(loose, `${artist}|${variant}`, entry));
  });

  return { exact, loose, size: files.length };
};

// Entre varios archivos con el mismo nombre elige el que cumple sus etiquetas year/album (el más específico primero)
const pickCandidate = (candidates, track) => {
  const trackAlbum = normalize(track.album);
  const valid = (candidates ?? []).filter(
    (entry) =>
      (entry.year === null || entry.year === track.year) && (entry.album === null || entry.album === trackAlbum),
  );
  const specificity = (entry) => (entry.year !== null ? 1 : 0) + (entry.album !== null ? 1 : 0);
  return valid.sort((a, b) => specificity(b) - specificity(a))[0] ?? null;
};

// mode: 'exact' (predeterminado) o 'flexible'
export const findVideo = (index, track, mode = 'exact') => {
  if (!index || index.size === 0 || !track) return null;
  const artist = normalize(track.artist);

  const exactHit = pickCandidate(index.exact.get(`${artist}|${normalize(track.title)}`), track);
  if (exactHit || mode !== 'flexible') return exactHit;

  const titles = looseTitleVariants(track.title);
  for (const title of titles) {
    const hit = pickCandidate(index.loose.get(`${artist}|${title}`), track);
    if (hit) return hit;
  }
  for (const title of titles) {
    const hit = pickCandidate(index.loose.get(`|${title}`), track);
    if (hit) return hit;
  }
  return null;
};

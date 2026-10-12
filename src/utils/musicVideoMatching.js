// Emparejado entre canciones y videos de /MusicVideos.
//
// ORGANIZACIÓN DE LA CARPETA (recomendada):
//   MusicVideos/Artista/Álbum/Título.mp4
//   MusicVideos/Artista/Sencillos/Título.mp4      (también vale "Sencillo" o "Singles": sin álbum)
// El artista y el álbum salen de las carpetas; el archivo se llama como la canción. También se acepta el estilo
// plano antiguo "Artista - Título.mp4" (en cualquier nivel).
//
// Etiquetas opcionales en el nombre del archivo (una por corchete, o varias separadas por ";"):
//   year=N   la pista debe tener ese año        album=...  la pista debe ser de ese álbum
//   offset=N segundos del video que corresponden al instante 0 del audio
//   rate=N   velocidad del video respecto al audio (1 = igual)       loop  repetir en bucle
// Un corchete que NO sea una etiqueta conocida (por ejemplo "[Take 18]") se toma como parte del título.
//
// MODO EXACTO (predeterminado): artista y título deben ser IGUALES a los de Navidrome (incluidos paréntesis y textos como
// "Remastered 2014" o "Take 18"; solo se ignoran mayúsculas, tildes y signos). Si el video está en una carpeta de ÁLBUM,
// la pista debe ser de ese álbum; en "Sencillos" sirve para cualquier álbum.
// MODO FLEXIBLE: además ignora "remaster", prueba el título sin paréntesis, acepta otros álbumes y archivos sin artista.

const REMASTER_NOISE = /[([]?\s*(\d{4}\s+)?remaster(ed)?(\s+\d{4})?\s*[)\]]?/gi;
const KNOWN_TAGS = ['year', 'album', 'offset', 'rate', 'loop'];
const SINGLES_FOLDER = /^(sencillos?|singles?|sin album|sin álbum)$/i;

export const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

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
  // offset y rate son null si el nombre no los trae: así se sabe si mandan las etiquetas o la sincronía automática
  const tags = { offset: null, rate: null, loop: false, year: null, album: null };
  const cleanName = baseName.replace(/\s*\[([^\]]*)\]/g, (whole, content) => {
    const parsed = content
      .split(';')
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        const separator = token.indexOf('=');
        return separator === -1
          ? { key: token.toLowerCase(), value: '' }
          : { key: token.slice(0, separator).trim().toLowerCase(), value: token.slice(separator + 1).trim() };
      });
    if (parsed.length === 0 || !parsed.every(({ key }) => KNOWN_TAGS.includes(key))) return whole;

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

// A partir de la ruta [Artista, Álbum, archivo] devuelve los datos del video
export const parseVideoPath = (segments, { mtime = 0, size = 0 } = {}) => {
  const fileName = segments[segments.length - 1];
  const folders = segments.slice(0, -1);
  const { cleanName, tags } = extractTags(fileName.replace(/\.[^.]+$/, ''));

  let artist = folders[0] ?? '';
  let album = null;
  if (folders.length >= 2 && !SINGLES_FOLDER.test(folders[1])) [, album] = folders;
  let title = cleanName;

  // Estilo plano "Artista - Título": el prefijo del archivo manda si no hay carpeta de artista
  const parts = cleanName.split(/\s[-–—]\s/);
  if (parts.length > 1) {
    if (!artist) {
      [artist] = parts;
      title = parts.slice(1).join(' - ');
    } else if (normalize(parts[0]) === normalize(artist)) {
      title = parts.slice(1).join(' - ');
    }
  }
  return {
    key: segments.join('/'),
    artist,
    album,
    isSingle: folders.length >= 1 && album === null,
    title,
    fileName,
    path: segments,
    mtime,
    size,
    tags,
  };
};

const addTo = (map, key, entry) => map.set(key, [...(map.get(key) ?? []), entry]);

// entries: resultado de parseVideoPath + url. Devuelve el índice de búsqueda
export const buildVideoIndex = (entries) => {
  const exact = new Map();
  const loose = new Map();

  const prepared = entries.map((entry) => ({
    ...entry,
    ...entry.tags,
    key: entry.key ?? entry.path.join('/'),
    albumKey: entry.album ? normalize(entry.album) : null,
    artistKey: normalize(entry.artist),
  }));

  prepared.forEach((entry) => {
    if (entry.artistKey) addTo(exact, `${entry.artistKey}|${normalize(entry.title)}`, entry);
    looseTitleVariants(entry.title).forEach((variant) => addTo(loose, `${entry.artistKey}|${variant}`, entry));
  });

  return { exact, loose, entries: prepared, size: prepared.length };
};

// Elige, entre archivos con el mismo nombre, el que cumple álbum / year / album (el más específico primero)
const pickCandidate = (candidates, track, strictAlbum) => {
  const trackAlbum = normalize(track.album);
  const matches = (entry, withAlbumFolder) =>
    (entry.year === null || entry.year === track.year) &&
    (entry.album === null || entry.album === trackAlbum) &&
    (!withAlbumFolder || entry.albumKey === null || entry.albumKey === trackAlbum);
  const specificity = (entry) =>
    (entry.year !== null ? 1 : 0) + (entry.album !== null ? 1 : 0) + (entry.albumKey !== null ? 1 : 0);

  const list = candidates ?? [];
  const strict = list.filter((entry) => matches(entry, true)).sort((a, b) => specificity(b) - specificity(a))[0];
  if (strict || strictAlbum) return strict ?? null;
  return list.filter((entry) => matches(entry, false))[0] ?? null;
};

// mode: 'exact' (predeterminado) o 'flexible'
export const findVideo = (index, track, mode = 'exact') => {
  if (!index || index.size === 0 || !track) return null;
  const artist = normalize(track.artist);

  const exactHit = pickCandidate(index.exact.get(`${artist}|${normalize(track.title)}`), track, mode !== 'flexible');
  if (exactHit || mode !== 'flexible') return exactHit;

  const titles = looseTitleVariants(track.title);
  for (const title of titles) {
    const hit = pickCandidate(index.loose.get(`${artist}|${title}`), track, false);
    if (hit) return hit;
  }
  for (const title of titles) {
    const hit = pickCandidate(index.loose.get(`|${title}`), track, false);
    if (hit) return hit;
  }
  return null;
};

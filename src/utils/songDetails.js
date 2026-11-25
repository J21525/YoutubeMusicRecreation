// Convierte el registro completo de una pista (tal como lo entrega Navidrome) en secciones
// legibles para mostrar TODOS sus datos. Lo que no esté en un grupo conocido va a "Otros datos",
// así nunca se pierde un campo aunque el servidor agregue más en el futuro.
import { formatTime } from './formatTime.js';

const GROUPS = [
  {
    title: 'General',
    keys: [
      'title', 'artist', 'albumArtist', 'album', 'trackNumber', 'track', 'discNumber', 'discSubtitle',
      'year', 'date', 'originalYear', 'originalDate', 'releaseYear', 'releaseDate', 'genre', 'genres',
      'compilation', 'comment', 'explicitStatus', 'sortTitle', 'sortArtistName', 'sortAlbumName',
      'orderTitle', 'orderArtistName', 'orderAlbumName', 'catalogNum', 'isrc',
    ],
  },
  {
    title: 'Audio',
    keys: [
      'suffix', 'codec', 'contentType', 'bitRate', 'bitDepth', 'sampleRate', 'channels', 'duration',
      'bpm', 'rgAlbumGain', 'rgAlbumPeak', 'rgTrackGain', 'rgTrackPeak', 'transcodedContentType',
    ],
  },
  {
    title: 'Archivo',
    keys: [
      'path', 'libraryPath', 'libraryId', 'folderId', 'size', 'hasCoverArt', 'missing', 'birthTime',
      'createdAt', 'created', 'updatedAt', 'changed', 'fullText',
    ],
  },
  {
    title: 'Estadísticas',
    keys: [
      'playCount', 'playDate', 'played', 'rating', 'userRating', 'averageRating', 'starred', 'starredAt',
    ],
  },
  {
    title: 'Identificadores',
    keys: [
      'id', 'albumId', 'artistId', 'albumArtistId', 'coverArt', 'parent', 'mediaType', 'type', 'isDir',
      'isVideo', 'musicBrainzId',
    ],
  },
];

const LABELS = {
  title: 'Título', artist: 'Artista', albumArtist: 'Artista del álbum', album: 'Álbum',
  trackNumber: 'Número de pista', track: 'Número de pista', discNumber: 'Disco', discSubtitle: 'Subtítulo del disco',
  year: 'Año', date: 'Fecha', originalYear: 'Año original', originalDate: 'Fecha original',
  releaseYear: 'Año de lanzamiento', releaseDate: 'Fecha de lanzamiento', genre: 'Género', genres: 'Géneros',
  compilation: 'Recopilatorio', comment: 'Comentario', explicitStatus: 'Contenido explícito',
  sortTitle: 'Título (orden)', sortArtistName: 'Artista (orden)', sortAlbumName: 'Álbum (orden)',
  orderTitle: 'Título (índice)', orderArtistName: 'Artista (índice)', orderAlbumName: 'Álbum (índice)',
  catalogNum: 'Número de catálogo', isrc: 'ISRC',
  suffix: 'Formato', codec: 'Códec', contentType: 'Tipo de contenido', bitRate: 'Tasa de bits',
  bitDepth: 'Profundidad de bits', sampleRate: 'Frecuencia de muestreo', channels: 'Canales',
  duration: 'Duración', bpm: 'BPM', rgAlbumGain: 'ReplayGain del álbum', rgAlbumPeak: 'Pico del álbum',
  rgTrackGain: 'ReplayGain de la pista', rgTrackPeak: 'Pico de la pista',
  transcodedContentType: 'Tipo transcodificado',
  path: 'Ruta', libraryPath: 'Ruta de la biblioteca', libraryId: 'Biblioteca', folderId: 'Carpeta', size: 'Tamaño',
  hasCoverArt: 'Tiene portada', missing: 'Archivo ausente', birthTime: 'Fecha de creación del archivo',
  createdAt: 'Añadida a la biblioteca', created: 'Añadida a la biblioteca', updatedAt: 'Última actualización',
  changed: 'Última modificación', fullText: 'Texto de búsqueda',
  playCount: 'Reproducciones', playDate: 'Última reproducción', played: 'Última reproducción',
  rating: 'Valoración', userRating: 'Tu valoración', averageRating: 'Valoración media',
  starred: 'Favorita', starredAt: 'Marcada como favorita',
  id: 'ID de la pista', albumId: 'ID del álbum', artistId: 'ID del artista', albumArtistId: 'ID del artista del álbum',
  coverArt: 'ID de la portada', parent: 'Carpeta padre', mediaType: 'Tipo de medio', type: 'Tipo',
  isDir: 'Es carpeta', isVideo: 'Es vídeo', musicBrainzId: 'MusicBrainz',
};

const DATE_KEY_PATTERN = /(At|Date|Time|created|changed|played|starred)$/i;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T/;

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toLocaleString('es', { maximumFractionDigits: 2 })} ${units[unit]}`;
};

// camelCase → "Camel case" para los campos que no tienen etiqueta propia
const humanize = (key) => {
  const spaced = key.replace(/\./g, ' › ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const formatScalar = (key, value) => {
  const name = key.split('.').pop();
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'string' && ISO_DATE_PATTERN.test(value)) {
    const date = new Date(value);
    // Navidrome usa 0001-01-01 para "nunca": no tiene sentido mostrarlo como fecha
    return date.getFullYear() <= 1 ? null : date.toLocaleString('es');
  }
  if (typeof value === 'string' && DATE_KEY_PATTERN.test(name) && !Number.isNaN(Date.parse(value))) {
    return new Date(value).toLocaleString('es');
  }
  if (typeof value !== 'number') return String(value);

  switch (name) {
    case 'size': return formatBytes(value);
    case 'duration': return `${formatTime(value)} (${value.toLocaleString('es', { maximumFractionDigits: 2 })} s)`;
    case 'bitRate': return `${value} kbps`;
    case 'bitDepth': return `${value} bits`;
    case 'sampleRate': return `${(value / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} kHz`;
    case 'rgAlbumGain':
    case 'rgTrackGain': return `${value.toLocaleString('es', { maximumFractionDigits: 2 })} dB`;
    case 'bpm': return `${value} BPM`;
    default: return value.toLocaleString('es', { maximumFractionDigits: 4, useGrouping: false });
  }
};

// Aplana objetos anidados (por ejemplo `tags` o `participants`) en filas "ruta → valor"
const flatten = (value, prefix = '', depth = 0, rows = []) => {
  if (value === null || value === undefined || value === '') return rows;

  if (Array.isArray(value)) {
    const allPrimitive = value.every((item) => item === null || typeof item !== 'object');
    if (allPrimitive) {
      const text = value.filter((item) => item !== null && item !== '').map(String).join(', ');
      if (text) rows.push({ key: prefix, value: text });
    } else if (depth < 3) {
      value.forEach((item, index) => flatten(item, `${prefix}.${index + 1}`, depth + 1, rows));
    } else {
      rows.push({ key: prefix, value: JSON.stringify(value) });
    }
    return rows;
  }

  if (typeof value === 'object') {
    if (depth >= 3) rows.push({ key: prefix, value: JSON.stringify(value) });
    else Object.entries(value).forEach(([key, inner]) => flatten(inner, prefix ? `${prefix}.${key}` : key, depth + 1, rows));
    return rows;
  }

  const formatted = formatScalar(prefix, value);
  if (formatted !== null) rows.push({ key: prefix, value: formatted });
  return rows;
};

// Devuelve [{ title, rows: [{ key, label, value, long }] }]
export const buildDetailSections = (song) => {
  if (!song) return [];
  const rows = flatten(song);
  const assigned = new Set();

  const sections = GROUPS.map((group) => {
    const groupRows = rows.filter((row) => {
      const root = row.key.split('.')[0];
      const belongs = group.keys.includes(root) && !assigned.has(row.key);
      if (belongs) assigned.add(row.key);
      return belongs;
    });
    return { title: group.title, rows: groupRows };
  });

  const others = rows.filter((row) => !assigned.has(row.key));
  sections.push({ title: 'Otros datos', rows: others });

  return sections
    .map((section) => ({
      title: section.title,
      rows: section.rows.map((row) => ({
        key: row.key,
        label: LABELS[row.key] ?? humanize(row.key),
        value: row.value,
        // Textos largos (letras, rutas, comentarios) se muestran en bloque
        long: row.value.length > 60 || row.value.includes('\n'),
      })),
    }))
    .filter((section) => section.rows.length > 0);
};

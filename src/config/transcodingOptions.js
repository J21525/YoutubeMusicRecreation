// Transcodificación: el servidor convierte el audio a un formato/calidad más ligeros antes de enviarlo.
// Se puede activar solo para ciertos tipos de archivo (por ejemplo, FLAC y WAV pesan mucho; MP3 no hace falta).

// "suffixes" son las extensiones que Navidrome reporta para cada pista
export const TRANSCODE_FILE_TYPES = [
  { id: 'flac', label: 'FLAC', note: 'Sin pérdida', suffixes: ['flac'] },
  { id: 'wav', label: 'WAV / AIFF', note: 'Sin comprimir', suffixes: ['wav', 'aiff', 'aif'] },
  { id: 'alac', label: 'ALAC / M4A', note: 'Apple sin pérdida o AAC', suffixes: ['m4a', 'alac'] },
  { id: 'ogg', label: 'OGG / Opus', note: '', suffixes: ['ogg', 'opus', 'oga'] },
  { id: 'mp3', label: 'MP3', note: 'Ya es ligero', suffixes: ['mp3'] },
  { id: 'aac', label: 'AAC / WMA', note: '', suffixes: ['aac', 'wma'] },
  { id: 'other', label: 'Otros formatos', note: 'APE, WV, DSD...', suffixes: [] },
];

export const TRANSCODE_FORMATS = [
  { value: 'mp3', label: 'MP3' },
  { value: 'opus', label: 'Opus' },
  { value: 'aac', label: 'AAC' },
];

export const TRANSCODE_BITRATES = [
  { value: 96, label: '96 kbps' },
  { value: 128, label: '128 kbps' },
  { value: 192, label: '192 kbps' },
  { value: 256, label: '256 kbps' },
  { value: 320, label: '320 kbps' },
];

export const DEFAULT_TRANSCODING = {
  enabled: false,
  format: 'mp3',
  maxBitRate: 192,
  // Por defecto, solo los formatos pesados quedan marcados (cuando se activa la transcodificación)
  types: { flac: true, wav: true, alac: true, ogg: false, mp3: false, aac: false, other: true },
  respectDataSaver: true, // si el navegador pide ahorrar datos, se transcodifica todo
};

export const getFileTypeId = (suffix) => {
  const lower = String(suffix ?? '').toLowerCase();
  return TRANSCODE_FILE_TYPES.find((type) => type.suffixes.includes(lower))?.id ?? 'other';
};

// ¿Hay que transcodificar esta pista? Devuelve null (se envía el archivo original) o { format, maxBitRate }
export const getTranscodeRule = (transcoding, suffix) => {
  if (!transcoding?.enabled) return null;
  const saveData = transcoding.respectDataSaver && typeof navigator !== 'undefined' && navigator.connection?.saveData;
  if (!saveData && !transcoding.types?.[getFileTypeId(suffix)]) return null;
  return { format: transcoding.format, maxBitRate: transcoding.maxBitRate };
};

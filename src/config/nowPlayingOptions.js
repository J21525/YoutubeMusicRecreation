// Opciones de la pantalla de reproducción (fuentes, colores, tamaños, elementos visibles...).
// Agregar una opción nueva es agregar una línea a su lista.

export const DEFAULT_NOW_PLAYING = {
  lyricsFont: 'default',
  lyricsSize: 'md',
  lyricsAlign: 'center',
  accent: 'white',
  background: 'cover',
  coverSize: 'md',
  visualizer: 'bars',
  // Elementos que se muestran debajo de la portada
  elements: {
    title: true,
    artist: true,
    album: true,
    year: true,
    format: true,
    genre: true,
    bitrate: true,
    plays: false,
  },
};

// Solo fuentes del sistema: no se descarga nada y funcionan sin conexión
export const LYRICS_FONT_OPTIONS = [
  { value: 'default', label: 'Predeterminada', stack: 'inherit' },
  { value: 'serif', label: 'Serif', stack: "Georgia, 'Times New Roman', serif" },
  { value: 'mono', label: 'Monoespaciada', stack: "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace" },
  { value: 'rounded', label: 'Redondeada', stack: "ui-rounded, 'Nunito', 'Trebuchet MS', 'Segoe UI', sans-serif" },
  { value: 'handwritten', label: 'Manuscrita', stack: "'Segoe Script', 'Bradley Hand', 'Brush Script MT', cursive" },
];

export const LYRICS_SIZE_OPTIONS = [
  { value: 'sm', label: 'Pequeño', scale: 0.8 },
  { value: 'md', label: 'Mediano', scale: 1 },
  { value: 'lg', label: 'Grande', scale: 1.25 },
  { value: 'xl', label: 'Muy grande', scale: 1.5 },
];

export const LYRICS_ALIGN_OPTIONS = [
  { value: 'left', label: 'Izquierda' },
  { value: 'center', label: 'Centro' },
  { value: 'right', label: 'Derecha' },
];

// color: null significa "tomarlo de la portada de la canción que suena"
export const ACCENT_OPTIONS = [
  { value: 'white', label: 'Blanco', color: '#ffffff' },
  { value: 'amber', label: 'Ámbar', color: '#ffc857' },
  { value: 'mint', label: 'Menta', color: '#6fdc97' },
  { value: 'sky', label: 'Cielo', color: '#8fb0ff' },
  { value: 'rose', label: 'Rosa', color: '#ff8fa3' },
  { value: 'violet', label: 'Violeta', color: '#c3a6ff' },
  { value: 'cover', label: 'Color de la portada', color: null },
];

export const BACKGROUND_OPTIONS = [
  { value: 'cover', label: 'Portada difuminada' },
  { value: 'gradient', label: 'Degradado' },
  { value: 'black', label: 'Negro' },
];

export const COVER_SIZE_OPTIONS = [
  { value: 'sm', label: 'Pequeña', size: '36vh' },
  { value: 'md', label: 'Mediana', size: '52vh' },
  { value: 'lg', label: 'Grande', size: '64vh' },
];

export const ELEMENT_OPTIONS = [
  { id: 'title', label: 'Título' },
  { id: 'artist', label: 'Artista' },
  { id: 'album', label: 'Álbum' },
  { id: 'year', label: 'Año' },
  { id: 'format', label: 'Tipo de archivo (FLAC, MP3…)' },
  { id: 'genre', label: 'Género' },
  { id: 'bitrate', label: 'Calidad (kbps)' },
  { id: 'plays', label: 'Reproducciones' },
];

// Tipos de visualizador de audio (se eligen con el selector rápido)
export const VISUALIZER_OPTIONS = [
  { value: 'bars', label: 'Barras', description: 'Ecualizador clásico' },
  { value: 'mirror', label: 'Espejo', description: 'Barras simétricas' },
  { value: 'wave', label: 'Onda', description: 'Forma de onda en vivo' },
  { value: 'radial', label: 'Circular', description: 'Barras en círculo' },
  { value: 'area', label: 'Espectro', description: 'Área suavizada' },
  { value: 'dots', label: 'Puntos', description: 'Matriz de luces' },
];

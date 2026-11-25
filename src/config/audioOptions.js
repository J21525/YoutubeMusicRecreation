// Opciones de audio: ecualizador, velocidad y temporizador de apagado.

// Frecuencias (Hz) de las 10 bandas del ecualizador y su etiqueta
export const EQ_BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const EQ_BAND_LABELS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
export const EQ_MIN_GAIN = -12;
export const EQ_MAX_GAIN = 12;

// Ganancia en dB para cada banda
export const EQ_PRESETS = [
  { value: 'flat', label: 'Plano', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { value: 'bass', label: 'Graves', gains: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0] },
  { value: 'treble', label: 'Agudos', gains: [0, 0, 0, 0, 0, 1, 3, 4, 5, 6] },
  { value: 'rock', label: 'Rock', gains: [5, 4, 2, -1, -2, -1, 2, 4, 5, 5] },
  { value: 'pop', label: 'Pop', gains: [-1, 1, 3, 4, 3, 0, -1, -1, 1, 2] },
  { value: 'jazz', label: 'Jazz', gains: [3, 2, 1, 2, -2, -2, 0, 1, 2, 3] },
  { value: 'classical', label: 'Clásica', gains: [4, 3, 2, 2, -1, -1, 0, 2, 3, 4] },
  { value: 'vocal', label: 'Voces', gains: [-2, -3, -2, 1, 4, 4, 3, 1, 0, -1] },
  { value: 'electronic', label: 'Electrónica', gains: [5, 4, 1, 0, -2, 2, 1, 2, 4, 5] },
  { value: 'loudness', label: 'Loudness', gains: [5, 3, 0, -1, -2, -2, -1, 1, 4, 5] },
];

export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 2;

// Minutos disponibles para el temporizador de apagado
export const SLEEP_TIMER_MINUTES = [5, 10, 15, 30, 45, 60, 90];

export const DEFAULT_AUDIO_PREFS = {
  playbackRate: 1,
  eqEnabled: false,
  eqPreset: 'flat',
  eqGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

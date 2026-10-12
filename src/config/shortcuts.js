// Atajos de teclado de la reproducción. Para cambiar una tecla basta con editar esta lista.
// bindings: teclas que activan la acción (event.key en minúsculas; shift: true si exige Mayús).
// display: lo que se muestra entre paréntesis al pasar el mouse por el botón.
export const SHORTCUTS = {
  playPause: { name: 'Reproducir / Pausar', display: 'Espacio', bindings: [{ key: ' ' }, { key: 'k' }] },
  stop: { name: 'Detener', display: 'X', bindings: [{ key: 'x' }] },
  previous: { name: 'Pista anterior', display: 'P', bindings: [{ key: 'p' }, { key: 'arrowleft', shift: true }] },
  next: { name: 'Pista siguiente', display: 'N', bindings: [{ key: 'n' }, { key: 'arrowright', shift: true }] },
  shuffle: { name: 'Aleatorio', display: 'S', bindings: [{ key: 's' }] },
  repeat: { name: 'Repetir', display: 'R', bindings: [{ key: 'r' }] },
  seekBack: { name: 'Retroceder 10 s', display: '←', bindings: [{ key: 'arrowleft' }, { key: 'j' }] },
  seekForward: { name: 'Adelantar 10 s', display: '→', bindings: [{ key: 'arrowright' }, { key: 'l', shift: true }] },
  volumeUp: { name: 'Subir volumen', display: '↑', bindings: [{ key: 'arrowup' }] },
  volumeDown: { name: 'Bajar volumen', display: '↓', bindings: [{ key: 'arrowdown' }] },
  mute: { name: 'Silenciar', display: 'M', bindings: [{ key: 'm' }] },
  favorite: { name: 'Marcar como favorita', display: 'F', bindings: [{ key: 'f' }] },
  nowPlaying: { name: 'Pantalla de reproducción', display: 'E', bindings: [{ key: 'e' }] },
  lyrics: { name: 'Letra', display: 'L', bindings: [{ key: 'l' }] },
  queue: { name: 'Cola de reproducción', display: 'Q', bindings: [{ key: 'q' }] },
  video: { name: 'Alternar video / solo audio', display: 'V', bindings: [{ key: 'v' }] },
  close: { name: 'Cerrar pantalla de reproducción', display: 'Esc', bindings: [{ key: 'escape' }] },
};

const KEY_LABELS = { ' ': 'Espacio', arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', escape: 'Esc' };

// Texto de una tecla para mostrar: "←", "Mayús + P", "Espacio"...
export const bindingLabel = (binding) =>
  `${binding.shift ? 'Mayús + ' : ''}${KEY_LABELS[binding.key] ?? binding.key.toUpperCase()}`;

export const shortcutOf = (action) => SHORTCUTS[action]?.display;

// ¿Qué acción dispara esta tecla? (null si ninguna)
export const findShortcutAction = (event) => {
  const key = event.key.toLowerCase();
  const entry = Object.entries(SHORTCUTS).find(([, shortcut]) =>
    shortcut.bindings.some((binding) => binding.key === key && Boolean(binding.shift) === event.shiftKey),
  );
  return entry ? entry[0] : null;
};

// Las teclas no deben actuar mientras se escribe en un campo
export const isTypingTarget = (target) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

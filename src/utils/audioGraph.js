// Cadena de audio con la Web Audio API:
//   <audio> → 10 filtros (ecualizador) → analizador (visualizador) → salida
//
// Importante: en cuanto un <audio> se conecta a esta cadena, TODO su sonido pasa por ella.
// Por eso solo se crea cuando el usuario usa el ecualizador o el visualizador (nunca al reproducir
// normalmente), y siempre se reanuda el contexto: un contexto suspendido deja el audio mudo.
import { EQ_BANDS } from '../config/audioOptions.js';

let sharedContext = null;
const graphs = new WeakMap(); // un <audio> solo puede conectarse una vez

// Devuelve la cadena ya creada para ese <audio>, sin crearla
export const peekAudioGraph = (element) => (element ? (graphs.get(element) ?? null) : null);

export const getAudioGraph = (element) => {
  if (!element) return null;
  const existing = graphs.get(element);
  if (existing) return existing;

  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return null;

  try {
    sharedContext ??= new AudioContextClass();
    const source = sharedContext.createMediaElementSource(element);

    const filters = EQ_BANDS.map((frequency) => {
      const filter = sharedContext.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = frequency;
      filter.Q.value = 1.1;
      filter.gain.value = 0;
      return filter;
    });

    const analyser = sharedContext.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;

    [source, ...filters, analyser, sharedContext.destination].reduce((from, to) => {
      from.connect(to);
      return to;
    });

    const graph = { context: sharedContext, filters, analyser };
    graphs.set(element, graph);
    return graph;
  } catch (error) {
    console.error('Could not create audio graph', error);
    return null;
  }
};

export const setEqualizerGains = (graph, gains) => {
  graph.filters.forEach((filter, index) => {
    filter.gain.value = gains[index] ?? 0;
  });
};

export const resumeAudioGraph = (graph) => {
  if (graph?.context.state === 'suspended') graph.context.resume().catch(() => {});
};

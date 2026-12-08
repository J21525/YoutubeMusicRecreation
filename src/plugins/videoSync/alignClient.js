// Comunicación con el Web Worker de alineación

let worker = null;
let nextId = 0;
const pending = new Map();

const rejectAll = (error) => {
  pending.forEach(({ reject }) => reject(error));
  pending.clear();
  worker = null;
};

const getWorker = () => {
  if (!worker) {
    worker = new Worker(new URL('./alignWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const request = pending.get(data.id);
      pending.delete(data.id);
      if (!request) return;
      if (data.error) request.reject(new Error(data.error));
      else request.resolve(data.result);
    };
    worker.onerror = () => rejectAll(new Error('Falló el análisis de audio.'));
  }
  return worker;
};

// song y video: { data: Float32Array, rate }. Los arreglos se TRANSFIEREN al worker (no se copian)
export const alignInWorker = (song, video) =>
  new Promise((resolve, reject) => {
    nextId += 1;
    pending.set(nextId, { resolve, reject });
    getWorker().postMessage(
      { id: nextId, song: song.data, songRate: song.rate, video: video.data, videoRate: video.rate },
      [song.data.buffer, video.data.buffer],
    );
  });

export const stopAlignWorker = () => {
  worker?.terminate();
  rejectAll(new Error('Análisis cancelado.'));
};

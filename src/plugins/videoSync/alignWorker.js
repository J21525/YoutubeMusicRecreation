// Web Worker: ejecuta la alineación de audio fuera del hilo principal, así la interfaz no se congela.
import { alignSignals } from './dsp.js';

self.onmessage = ({ data }) => {
  const { id, song, songRate, video, videoRate } = data;
  try {
    self.postMessage({ id, result: alignSignals(song, songRate, video, videoRate) });
  } catch (error) {
    self.postMessage({ id, error: error?.message ?? String(error) });
  }
};

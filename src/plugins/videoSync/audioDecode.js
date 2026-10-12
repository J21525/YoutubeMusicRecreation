// Descarga y decodificación de audio en el navegador (Web Audio API).

// Descarga un archivo informando el avance. Si no se conoce el tamaño, el avance es indeterminado.
export const fetchBytes = async (url, { signal, onProgress } = {}) => {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);
  const total = Number(response.headers.get('Content-Length')) || 0;
  if (!response.body?.getReader) return response.arrayBuffer();

  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (total && onProgress) onProgress(received / total);
  }
  const bytes = new Uint8Array(received);
  let position = 0;
  chunks.forEach((chunk) => {
    bytes.set(chunk, position);
    position += chunk.length;
  });
  return bytes.buffer;
};

// Decodifica el audio de un archivo (canción o video .mp4) a mono, a 22 050 Hz: es lo único que hace falta para comparar
export const decodeToMono = async (bytes) => {
  const Context = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Context) throw new Error('Este navegador no puede analizar audio.');
  const buffer = await new Context(1, 1, 22050).decodeAudioData(bytes);

  const mono = new Float32Array(buffer.length);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < mono.length; i += 1) mono[i] += data[i] / buffer.numberOfChannels;
  }
  return { data: mono, rate: buffer.sampleRate, duration: buffer.duration };
};

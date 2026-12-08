// Alineación de audio: calcula en qué segundo del VIDEO suena lo mismo que en la CANCIÓN.
// Es matemática pura (sin navegador), así que corre dentro de un Web Worker y no congela la interfaz.
//
// Resultado: videoTime = offset + songTime × rate
//  1. Se reducen ambas señales a ~8 kHz y se calculan "huellas" de energía (graves y agudos, 50 por segundo).
//  2. Se toman 8 ventanas de 12 s repartidas por la canción y cada una se busca (correlación cruzada con FFT) en TODO
//     el audio del video, entre -120 s y +120 s. Cada ventana da un desfase propio. Si el video va a otra velocidad
//     (por ejemplo 25 fps acelerado un 4 %), cada ventana se prueba además estirada entre 0,92× y 1,08×.
//  3. Se ajusta una recta a esos desfases con RANSAC (ignora ventanas equivocadas): su pendiente es la diferencia de
//     velocidad (por ejemplo, un video acelerado un 4 %) y el cruce con el eje es el desfase inicial.
//  4. Con la forma de onda de 3 s se afina el desfase a la fracción de milisegundo (si es la misma mezcla).

export const TARGET_RATE = 8000;
const FRAME_SECONDS = 0.02;
const MAX_SEARCH_SECONDS = 120;

export const decimate = (data, rate) => {
  const factor = Math.max(1, Math.round(rate / TARGET_RATE));
  if (factor === 1) return { data, rate };
  const length = Math.floor(data.length / factor);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    let sum = 0;
    const base = i * factor;
    for (let j = 0; j < factor; j += 1) sum += data[base + j];
    out[i] = sum / factor;
  }
  return { data: out, rate: rate / factor };
};

/* ---------- FFT ---------- */

const nextPow2 = (n) => 2 ** Math.ceil(Math.log2(Math.max(2, n)));

const fft = (re, im, inverse) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = ((inverse ? 2 : -2) * Math.PI) / len;
    const wLenRe = Math.cos(angle);
    const wLenIm = Math.sin(angle);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j += 1) {
        const a = i + j;
        const b = a + half;
        const vRe = re[b] * wRe - im[b] * wIm;
        const vIm = re[b] * wIm + im[b] * wRe;
        re[b] = re[a] - vRe;
        im[b] = im[a] - vIm;
        re[a] += vRe;
        im[a] += vIm;
        const nextRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nextRe;
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i += 1) {
      re[i] /= n;
      im[i] /= n;
    }
  }
};

// c[k - minLag] = Σ a[i] · b[i + k]   para k entre minLag y maxLag
const crossCorrelate = (a, b, minLag, maxLag) => {
  const size = nextPow2(a.length + b.length);
  const aRe = new Float64Array(size);
  const aIm = new Float64Array(size);
  const bRe = new Float64Array(size);
  const bIm = new Float64Array(size);
  aRe.set(a);
  bRe.set(b);
  fft(aRe, aIm, false);
  fft(bRe, bIm, false);
  for (let i = 0; i < size; i += 1) {
    const re = aRe[i] * bRe[i] + aIm[i] * bIm[i];
    const im = aRe[i] * bIm[i] - aIm[i] * bRe[i];
    aRe[i] = re;
    aIm[i] = im;
  }
  fft(aRe, aIm, true);
  const out = new Float64Array(maxLag - minLag + 1);
  for (let k = minLag; k <= maxLag; k += 1) out[k - minLag] = aRe[((k % size) + size) % size];
  return out;
};

/* ---------- Huellas ---------- */

const toFeature = (energy) => {
  const n = energy.length;
  const logs = new Float64Array(n);
  const floor = Math.log(1e-3);
  for (let i = 0; i < n; i += 1) logs[i] = Math.max(floor, Math.log(Math.sqrt(energy[i]) + 1e-9));

  // Se resta la media local (±0,5 s): quedan los cambios (golpes, notas), no el volumen general
  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i += 1) prefix[i + 1] = prefix[i] + logs[i];
  const radius = 25;
  const out = new Float32Array(n);
  let sumSq = 0;
  for (let i = 0; i < n; i += 1) {
    const from = Math.max(0, i - radius);
    const to = Math.min(n, i + radius + 1);
    const value = logs[i] - (prefix[to] - prefix[from]) / (to - from);
    out[i] = value;
    sumSq += value * value;
  }
  const std = Math.sqrt(sumSq / Math.max(1, n));
  if (std < 1e-9) return out.fill(0);
  for (let i = 0; i < n; i += 1) out[i] /= std;
  return out;
};

// Devuelve [graves, agudos], cada una a 50 valores por segundo
export const extractFeatures = (signal, rate) => {
  const hop = Math.max(1, Math.round(rate * FRAME_SECONDS));
  const frames = Math.floor(signal.length / hop);
  const alpha = 1 - Math.exp((-2 * Math.PI * 300) / rate);
  const lowEnergy = new Float64Array(frames);
  const highEnergy = new Float64Array(frames);
  let low = 0;
  for (let frame = 0; frame < frames; frame += 1) {
    let l = 0;
    let h = 0;
    for (let i = frame * hop; i < (frame + 1) * hop; i += 1) {
      const x = signal[i];
      low += alpha * (x - low);
      const high = x - low;
      l += low * low;
      h += high * high;
    }
    lowEnergy[frame] = l / hop;
    highEnergy[frame] = h / hop;
  }
  return { bands: [toFeature(lowEnergy), toFeature(highEnergy)], hop };
};

/* ---------- Ventanas y ajuste ---------- */

const median = (values) => {
  const sorted = [...values].sort((x, y) => x - y);
  return sorted[Math.floor(sorted.length / 2)];
};

// Recta lag = a + b·t por mínimos cuadrados ponderados
const fitLine = (points) => {
  let sw = 0;
  let st = 0;
  let sl = 0;
  let stt = 0;
  let stl = 0;
  points.forEach(({ t, lag, z }) => {
    const w = Math.max(0.1, z);
    sw += w;
    st += w * t;
    sl += w * lag;
    stt += w * t * t;
    stl += w * t * lag;
  });
  const denominator = sw * stt - st * st;
  if (Math.abs(denominator) < 1e-9) return { a: sl / sw, b: 0 };
  const b = (sw * stl - st * sl) / denominator;
  return { a: (sl - b * st) / sw, b };
};

// Estira una curva a una nueva longitud (interpolación lineal)
const stretchCurve = (curve, newLength) => {
  const out = new Float32Array(newLength);
  const ratio = (curve.length - 1) / Math.max(1, newLength - 1);
  for (let i = 0; i < newLength; i += 1) {
    const position = i * ratio;
    const k = Math.floor(position);
    const fraction = position - k;
    out[i] = curve[k] * (1 - fraction) + (curve[Math.min(curve.length - 1, k + 1)] ?? 0) * fraction;
  }
  return out;
};

// Busca UNA ventana de la canción (estirada "speed" veces) en todo el audio del video.
// Devuelve lag = (segundo del video) − (segundo de la canción) en el centro de la ventana, y qué tan claro es el pico (z)
const locateWindow = (songBands, videoBands, start, length, speed, maxLagFrames, frameSeconds) => {
  const stretchedLength = Math.max(8, Math.round(length * speed));
  const center = Math.round(start * speed);
  const minLag = center - maxLagFrames;
  const maxLag = center + maxLagFrames;
  const total = new Float64Array(maxLag - minLag + 1);
  songBands.forEach((band, index) => {
    const window = band.subarray(start, start + length);
    const shaped = speed === 1 ? window : stretchCurve(window, stretchedLength);
    const correlation = crossCorrelate(shaped, videoBands[index], minLag, maxLag);
    for (let i = 0; i < total.length; i += 1) total[i] += correlation[i];
  });

  let peak = 0;
  let mean = 0;
  for (let i = 0; i < total.length; i += 1) {
    mean += total[i];
    if (total[i] > total[peak]) peak = i;
  }
  mean /= total.length;
  let variance = 0;
  for (let i = 0; i < total.length; i += 1) variance += (total[i] - mean) ** 2;
  const z = (total[peak] - mean) / (Math.sqrt(variance / total.length) + 1e-9);

  // Interpolación parabólica: precisión menor que un fotograma (20 ms)
  let fraction = 0;
  if (peak > 0 && peak < total.length - 1) {
    const y0 = total[peak - 1];
    const y1 = total[peak];
    const y2 = total[peak + 1];
    const curvature = y0 - 2 * y1 + y2;
    if (Math.abs(curvature) > 1e-9) fraction = Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / curvature));
  }
  const videoCenter = (peak + minLag + fraction + stretchedLength / 2) * frameSeconds;
  const songCenter = (start + length / 2) * frameSeconds;
  return { t: songCenter, lag: videoCenter - songCenter, z, speed };
};

// RANSAC: prueba la recta de cada par de puntos y se queda con la que más puntos explica
const robustLine = (points) => {
  const TOLERANCE = 0.4;
  let best = null;
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const slope = (points[j].lag - points[i].lag) / (points[j].t - points[i].t);
      if (Math.abs(slope) > 0.08) continue;
      const intercept = points[i].lag - slope * points[i].t;
      const inliers = points.filter((p) => Math.abs(p.lag - (intercept + slope * p.t)) < TOLERANCE);
      const quality = inliers.length + inliers.reduce((sum, p) => sum + Math.min(p.z, 20), 0) / 1000;
      if (!best || quality > best.quality) best = { inliers, quality };
    }
  }
  return best?.inliers ?? [];
};

// Afinado con la forma de onda (solo funciona si el video usa la misma mezcla de la canción)
const refineWithWaveform = (song, video, rate, offset, speed) => {
  const segment = Math.round(3 * rate);
  const songSeconds = song.length / rate;
  const middle = songSeconds * 0.45;
  const start = Math.min(Math.round(middle * rate), song.length - segment - 1);
  if (start < 0) return null;

  const predicted = Math.round((offset + speed * (start / rate)) * rate);
  const search = Math.round(0.15 * rate);

  let normSong = 0;
  for (let i = 0; i < segment; i += 1) normSong += song[start + i] * song[start + i];
  if (normSong < 1e-6) return null;

  // Energía acumulada del video para normalizar en cada posición
  const lo = predicted - search;
  const hi = predicted + search + segment;
  if (lo < 0 || hi >= video.length) return null;
  const prefix = new Float64Array(hi - lo + 2);
  for (let i = lo; i <= hi; i += 1) prefix[i - lo + 1] = prefix[i - lo] + video[i] * video[i];

  let best = -Infinity;
  let bestShift = 0;
  for (let shift = -search; shift <= search; shift += 1) {
    const base = predicted + shift;
    let dot = 0;
    for (let i = 0; i < segment; i += 1) dot += song[start + i] * video[base + i];
    const energy = prefix[base - lo + segment] - prefix[base - lo];
    const score = dot / Math.sqrt(normSong * energy + 1e-9);
    if (score > best) {
      best = score;
      bestShift = shift;
    }
  }
  return { shiftSeconds: bestShift / rate, score: best };
};

export const alignSignals = (songRaw, songRate, videoRaw, videoRate) => {
  const song = decimate(songRaw, songRate);
  const video = decimate(videoRaw, videoRate);
  if (Math.abs(song.rate - video.rate) > 1) throw new Error('Las frecuencias de muestreo no coinciden.');
  const rate = song.rate;

  const songFeatures = extractFeatures(song.data, rate);
  const videoFeatures = extractFeatures(video.data, rate);
  const frameSeconds = songFeatures.hop / rate;
  const songFrames = songFeatures.bands[0].length;
  const videoFrames = videoFeatures.bands[0].length;
  if (songFrames < 500 || videoFrames < 500) throw new Error('El audio es demasiado corto para analizarlo.');

  // 1) Cada ventana de la canción se busca por separado en el video
  const WINDOWS = 8;
  const windowFrames = Math.min(Math.round(12 / frameSeconds), Math.floor(songFrames / 4));
  const maxLagFrames = Math.min(Math.round(MAX_SEARCH_SECONDS / frameSeconds), Math.max(songFrames, videoFrames) - 1);
  const starts = Array.from({ length: WINDOWS }, (_, w) =>
    Math.floor((songFrames - windowFrames) * (0.04 + (0.84 * w) / (WINDOWS - 1))),
  );

  // Primero a la misma velocidad (lo habitual); si no alcanza, se prueban velocidades de 0,92× a 1,08×
  let candidates = starts.map((start) => locateWindow(songFeatures.bands, videoFeatures.bands, start, windowFrames, 1, maxLagFrames, frameSeconds));
  let inliers = robustLine(candidates.filter((p) => p.z > 6));
  if (inliers.length < 6) {
    const speeds = [0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.08];
    const scanned = starts.map((start, index) => {
      let best = candidates[index];
      speeds.forEach((speedTry) => {
        const attempt = locateWindow(songFeatures.bands, videoFeatures.bands, start, windowFrames, speedTry, maxLagFrames, frameSeconds);
        if (attempt.z > best.z) best = attempt;
      });
      return best;
    });
    const scannedInliers = robustLine(scanned.filter((p) => p.z > 6));
    if (scannedInliers.length > inliers.length) {
      candidates = scanned;
      inliers = scannedInliers;
    }
  }
  if (inliers.length < 3) {
    return { offset: 0, rate: 1, confidence: 0, details: { windows: inliers.length, zScore: Math.round(Math.max(...candidates.map((p) => p.z)) * 10) / 10, waveformScore: null } };
  }

  // 2) Modelo: videoTime = offset + songTime × speed
  let offset = median(inliers.map((p) => p.lag));
  let speed = 1;
  if (inliers.length >= 3) {
    const { a, b } = fitLine(inliers);
    if (Math.abs(b) > 0.002) {
      offset = a;
      speed = 1 + b;
    }
  }

  // 3) Afinado con la forma de onda (solo si no hay cambio de velocidad)
  const refined = speed === 1 ? refineWithWaveform(song.data, video.data, rate, offset, speed) : null;
  const waveformGood = refined && refined.score > 0.35;
  if (waveformGood) offset += refined.shiftSeconds;

  const meanZ = inliers.reduce((sum, p) => sum + p.z, 0) / inliers.length;
  const confidence = Math.max(
    0,
    Math.min(1, 0.5 * (inliers.length / WINDOWS) + 0.35 * Math.min(1, meanZ / 15) + 0.15 * (waveformGood ? Math.min(1, refined.score) : 0)),
  );

  return {
    offset: Math.round(offset * 1000) / 1000,
    rate: Math.round(speed * 100000) / 100000,
    confidence: Math.round(confidence * 100) / 100,
    details: { windows: inliers.length, zScore: Math.round(meanZ * 10) / 10, waveformScore: refined ? Math.round(refined.score * 100) / 100 : null },
  };
};

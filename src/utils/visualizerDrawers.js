// Dibujos del visualizador de audio. Cada función recibe el contexto 2D, el tamaño del lienzo,
// los datos del analizador ({ freq, wave, time }) y el color de acento.

// Agrupa el espectro en `count` bandas con escala logarítmica (los graves ocupan más espacio,
// como en un ecualizador real). Devuelve valores entre 0 y 1.
export const getBands = (freq, count) => {
  const usable = Math.floor(freq.length * 0.75);
  const bands = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const start = Math.floor((i / count) ** 2.2 * usable);
    const end = Math.max(start + 1, Math.floor(((i + 1) / count) ** 2.2 * usable));
    let sum = 0;
    for (let j = start; j < end; j += 1) sum += freq[j];
    bands[i] = sum / (end - start) / 255;
  }
  return bands;
};

const roundedBar = (ctx, x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, Math.abs(height) / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, r);
  ctx.fill();
};

const drawBars = (ctx, width, height, { freq }, color) => {
  const count = 64;
  const bands = getBands(freq, count);
  const slot = width / count;
  ctx.fillStyle = color;
  bands.forEach((level, i) => {
    const barHeight = Math.max(3, level * height * 0.95);
    ctx.globalAlpha = 0.45 + level * 0.55;
    roundedBar(ctx, i * slot + slot * 0.15, height - barHeight, slot * 0.7, barHeight, 3);
  });
  ctx.globalAlpha = 1;
};

const drawMirror = (ctx, width, height, { freq }, color) => {
  const count = 48;
  const bands = getBands(freq, count);
  const slot = width / count;
  const middle = height / 2;
  ctx.fillStyle = color;
  bands.forEach((level, i) => {
    const half = Math.max(2, level * middle * 0.95);
    ctx.globalAlpha = 0.4 + level * 0.6;
    roundedBar(ctx, i * slot + slot * 0.2, middle - half, slot * 0.6, half * 2, 3);
  });
  ctx.globalAlpha = 1;
};

const drawWave = (ctx, width, height, { wave }, color) => {
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  const step = Math.max(1, Math.floor(wave.length / width));
  for (let x = 0; x < width; x += 1) {
    const sample = wave[Math.min(wave.length - 1, x * step)] / 128 - 1;
    const y = height / 2 + sample * height * 0.42;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
};

const drawRadial = (ctx, width, height, { freq, time }, color) => {
  const count = 96;
  const bands = getBands(freq, count);
  const cx = width / 2;
  const cy = height / 2;
  const baseRadius = Math.min(width, height) * 0.22;
  const maxLength = Math.min(width, height) * 0.26;
  const rotation = time / 6000;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, (2 * Math.PI * baseRadius) / count - 2);
  ctx.lineCap = 'round';
  bands.forEach((level, i) => {
    const angle = (i / count) * Math.PI * 2 + rotation;
    const length = 4 + level * maxLength;
    ctx.globalAlpha = 0.4 + level * 0.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * baseRadius, cy + Math.sin(angle) * baseRadius);
    ctx.lineTo(cx + Math.cos(angle) * (baseRadius + length), cy + Math.sin(angle) * (baseRadius + length));
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
};

const drawArea = (ctx, width, height, { freq }, color) => {
  const count = 96;
  const bands = getBands(freq, count);
  const slot = width / (count - 1);
  const points = bands.map((level, i) => [i * slot, height - Math.max(2, level * height * 0.9)]);

  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i][0] + points[i + 1][0]) / 2;
    const midY = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], midX, midY);
  }
  ctx.lineTo(width, points[points.length - 1][1]);
  ctx.lineTo(width, height);
  ctx.closePath();

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.globalAlpha = 1;
};

const drawDots = (ctx, width, height, { freq }, color) => {
  const columns = 32;
  const rows = 14;
  const bands = getBands(freq, columns);
  const cellWidth = width / columns;
  const cellHeight = height / rows;
  const radius = Math.max(2, Math.min(cellWidth, cellHeight) * 0.28);
  ctx.fillStyle = color;
  bands.forEach((level, column) => {
    const lit = Math.round(level * rows);
    for (let row = 0; row < rows; row += 1) {
      ctx.globalAlpha = row < lit ? 0.95 : 0.12;
      ctx.beginPath();
      ctx.arc(column * cellWidth + cellWidth / 2, height - row * cellHeight - cellHeight / 2, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
};

export const VISUALIZER_DRAWERS = {
  bars: drawBars,
  mirror: drawMirror,
  wave: drawWave,
  radial: drawRadial,
  area: drawArea,
  dots: drawDots,
};

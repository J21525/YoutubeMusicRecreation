import { formatDuration } from './statsAggregation.js';

// Genera una imagen vertical (1080×1920) con el resumen del Wrapped y la descarga.
// Solo usa texto y degradados: no necesita cargar portadas, así que nunca falla por permisos de imagen.
export const downloadWrappedImage = ({ name, periodLabel, summary, persona }) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
  gradient.addColorStop(0, '#6d28d9');
  gradient.addColorStop(0.5, '#be185d');
  gradient.addColorStop(1, '#f59e0b');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(60, 300, 960, 1440);

  const font = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 64px ${font}`;
  ctx.fillText('Mi Wrapped', 80, 160);
  ctx.font = `500 38px ${font}`;
  ctx.fillText(`${name} · ${periodLabel}`, 80, 220);

  let y = 420;
  const section = (title, lines) => {
    ctx.font = `700 34px ${font}`;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(title.toUpperCase(), 110, y);
    y += 56;
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 46px ${font}`;
    lines.slice(0, 5).forEach((line, index) => {
      const text = `${index + 1}. ${line}`;
      ctx.fillText(text.length > 34 ? `${text.slice(0, 33)}…` : text, 110, y);
      y += 62;
    });
    y += 34;
  };

  section('Artistas', summary.topArtists.map((artist) => artist.name));
  section('Canciones', summary.topSongs.map((song) => song.title));
  section('Géneros', summary.topGenres.map((genre) => genre.name));

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 110px ${font}`;
  ctx.fillText(summary.minutes.toLocaleString('es'), 110, 1560);
  ctx.font = `500 40px ${font}`;
  ctx.fillText(`minutos · ${formatDuration(summary.minutes)}`, 110, 1620);
  ctx.font = `600 44px ${font}`;
  ctx.fillText(`${persona.emoji} ${persona.name}`, 110, 1700);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mi-wrapped.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};

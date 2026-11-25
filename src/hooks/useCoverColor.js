import { useEffect, useState } from 'react';

// Color dominante y "vivo" de una portada, para usarlo como color de acento.
// Solo calcula cuando `enabled` es true. Si la imagen no se puede leer, devuelve null.
const rgbToHsl = (r, g, b) => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const lightness = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return [0, 0, lightness];
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue;
  if (max === rn) hue = ((gn - bn) / delta) % 6;
  else if (max === gn) hue = (bn - rn) / delta + 2;
  else hue = (rn - gn) / delta + 4;
  return [(hue * 60 + 360) % 360, saturation, lightness];
};

const SAMPLE_SIZE = 24;

export const useCoverColor = (url, enabled) => {
  const [result, setResult] = useState({ url: null, color: null });

  useEffect(() => {
    if (!enabled || !url) return undefined;
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = SAMPLE_SIZE;
        canvas.height = SAMPLE_SIZE;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
        const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

        // Los píxeles más saturados y de brillo medio pesan más: evita grises y negros
        let red = 0;
        let green = 0;
        let blue = 0;
        let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          const [, saturation, lightness] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
          const weight = 0.05 + saturation * (1 - Math.abs(2 * lightness - 1));
          red += data[i] * weight;
          green += data[i + 1] * weight;
          blue += data[i + 2] * weight;
          total += weight;
        }
        const [hue, saturation] = rgbToHsl(red / total, green / total, blue / total);
        // Se aclara para que se lea bien sobre el fondo oscuro de la pantalla
        const color = `hsl(${Math.round(hue)} ${Math.round(Math.max(saturation, 0.5) * 100)}% 72%)`;
        if (!cancelled) setResult({ url, color });
      } catch {
        // Imagen de otro origen sin permisos (CORS): se usa el color por defecto
      }
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url, enabled]);

  // Solo vale el color calculado para ESTA portada (evita mostrar el de la canción anterior)
  return enabled && result.url === url ? result.color : null;
};

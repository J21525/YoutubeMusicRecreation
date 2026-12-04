// Fondos de pantalla incluidos: dibujos vectoriales (SVG) originales de este proyecto, libres de derechos.
// Cada uno es una función que devuelve el SVG; se convierten a "data URL" para usarse como fondo CSS.
// Para agregar uno, suma una entrada aquí. (Las fotos propias se suben desde la configuración.)

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

const gradient = (id, stops, angle = 135) =>
  `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops
    .map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`)
    .join('')}</linearGradient>`;

export const WALLPAPERS = [
  {
    id: 'aurora',
    label: 'Aurora',
    svg: () =>
      svg(`<defs>${gradient('a', [[0, '#0f2027'], [0.5, '#203a43'], [1, '#2c5364']])}<filter id="b"><feGaussianBlur stdDeviation="70"/></filter></defs>
<rect width="1600" height="900" fill="url(#a)"/><g filter="url(#b)"><ellipse cx="420" cy="260" rx="380" ry="150" fill="#27e0a3" opacity=".55"/><ellipse cx="1150" cy="200" rx="420" ry="130" fill="#7b61ff" opacity=".5"/><ellipse cx="800" cy="520" rx="520" ry="110" fill="#14b8d6" opacity=".4"/></g>`),
  },
  {
    id: 'sunset',
    label: 'Atardecer',
    svg: () =>
      svg(`<defs>${gradient('s', [[0, '#1b1035'], [0.45, '#7b2d6b'], [0.75, '#f0625d'], [1, '#ffb347']], 90)}</defs>
<rect width="1600" height="900" fill="url(#s)"/><circle cx="800" cy="640" r="170" fill="#ffd27a" opacity=".9"/><path d="M0 700 L260 560 L480 680 L760 520 L1040 690 L1300 570 L1600 700 V900 H0Z" fill="#1b1035" opacity=".85"/>`),
  },
  {
    id: 'waves',
    label: 'Olas',
    svg: () =>
      svg(`<defs>${gradient('w', [[0, '#0b132b'], [1, '#1c2541']], 90)}</defs><rect width="1600" height="900" fill="url(#w)"/>
${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${460 + i * 70} C 300 ${380 + i * 70}, 500 ${560 + i * 70}, 800 ${470 + i * 70} S 1300 ${400 + i * 70}, 1600 ${480 + i * 70} V900 H0Z" fill="#5bc0be" opacity="${0.1 + i * 0.07}"/>`).join('')}`),
  },
  {
    id: 'mesh',
    label: 'Malla de color',
    svg: () =>
      svg(`<defs><filter id="m"><feGaussianBlur stdDeviation="90"/></filter></defs><rect width="1600" height="900" fill="#12121c"/>
<g filter="url(#m)"><circle cx="250" cy="200" r="260" fill="#ff4d8d"/><circle cx="1350" cy="150" r="300" fill="#5b8cff"/><circle cx="900" cy="760" r="320" fill="#ffb84d"/><circle cx="1500" cy="700" r="220" fill="#7a5cff"/></g>`),
  },
  {
    id: 'grid',
    label: 'Cuadrícula',
    svg: () =>
      svg(`<defs><pattern id="g" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="2"/></pattern>${gradient('gg', [[0, '#111827'], [1, '#1f2937']])}</defs>
<rect width="1600" height="900" fill="url(#gg)"/><rect width="1600" height="900" fill="url(#g)"/>`),
  },
  {
    id: 'notes',
    label: 'Notas musicales',
    svg: () =>
      svg(`<defs>${gradient('n', [[0, '#2b1055'], [1, '#7597de']])}</defs><rect width="1600" height="900" fill="url(#n)"/>
${Array.from({ length: 22 }, (_, i) => {
        const x = (i * 197) % 1560 + 20;
        const y = (i * 131) % 840 + 20;
        const size = 40 + ((i * 37) % 70);
        return `<text x="${x}" y="${y}" font-size="${size}" fill="#fff" opacity=".07" font-family="serif">${i % 3 === 0 ? '♫' : i % 3 === 1 ? '♪' : '♬'}</text>`;
      }).join('')}`),
  },
];

export const wallpaperToCss = (wallpaper) => `url("data:image/svg+xml;utf8,${encodeURIComponent(wallpaper.svg())}")`;

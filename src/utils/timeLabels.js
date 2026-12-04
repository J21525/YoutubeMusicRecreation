const DAY_MS = 86_400_000;

const startOfDay = (timestamp) => {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

// Agrupa elementos con fecha en "Hoy", "Ayer", "Esta semana", "Este mes" y "Antes" (de lo más nuevo a lo más viejo)
export const groupByDay = (items, getTimestamp) => {
  const today = startOfDay(Date.now());
  const groups = new Map();
  items.forEach((item) => {
    const day = startOfDay(getTimestamp(item));
    let label = 'Antes';
    if (day >= today) label = 'Hoy';
    else if (day >= today - DAY_MS) label = 'Ayer';
    else if (day >= today - 7 * DAY_MS) label = 'Esta semana';
    else if (day >= today - 30 * DAY_MS) label = 'Este mes';
    groups.set(label, [...(groups.get(label) ?? []), item]);
  });
  return [...groups.entries()].map(([label, groupItems]) => ({ label, items: groupItems }));
};

const formatter = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

export const relativeTime = (timestamp) => {
  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return 'justo ahora';
  if (abs < 3600) return formatter.format(Math.round(seconds / 60), 'minute');
  if (abs < 86_400) return formatter.format(Math.round(seconds / 3600), 'hour');
  if (abs < 30 * 86_400) return formatter.format(Math.round(seconds / 86_400), 'day');
  return new Date(timestamp).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
};

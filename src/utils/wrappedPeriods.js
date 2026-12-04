// Lapsos que se pueden elegir para crear un Wrapped. Cada uno devuelve { from, to, label } en milisegundos.
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const endOfDay = (date) => startOfDay(date) + 24 * 60 * 60 * 1000 - 1;

const formatDay = (timestamp) =>
  new Date(timestamp).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

export const PERIOD_OPTIONS = [
  { value: 'all', label: 'Todo el tiempo' },
  { value: 'month', label: 'Último mes' },
  { value: 'quarter', label: 'Últimos 3 meses' },
  { value: 'year', label: 'Este año' },
  { value: 'lastYear', label: 'Año pasado' },
  { value: 'custom', label: 'Personalizado' },
];

export const buildPeriod = (value, customFrom, customTo) => {
  const now = new Date();
  let from;
  let to = endOfDay(now);
  let label;

  switch (value) {
    case 'all':
      from = 0;
      label = 'todo el tiempo';
      break;
    case 'month':
      from = startOfDay(new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()));
      label = 'el último mes';
      break;
    case 'quarter':
      from = startOfDay(new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()));
      label = 'los últimos 3 meses';
      break;
    case 'lastYear':
      from = new Date(now.getFullYear() - 1, 0, 1).getTime();
      to = endOfDay(new Date(now.getFullYear() - 1, 11, 31));
      label = String(now.getFullYear() - 1);
      break;
    case 'custom': {
      if (!customFrom || !customTo) return null;
      from = startOfDay(new Date(`${customFrom}T00:00:00`));
      to = endOfDay(new Date(`${customTo}T00:00:00`));
      if (Number.isNaN(from) || Number.isNaN(to) || from > to) return null;
      label = `${formatDay(from)} – ${formatDay(to)}`;
      break;
    }
    default:
      from = new Date(now.getFullYear(), 0, 1).getTime();
      label = String(now.getFullYear());
  }

  return { from, to, label, isAll: value === 'all' };
};

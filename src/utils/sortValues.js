// Convierte una fecha (texto ISO) en número para poder ordenar. Si no es válida devuelve 0.
export const toTimestamp = (value) => {
  if (typeof value !== 'string') return 0;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
};

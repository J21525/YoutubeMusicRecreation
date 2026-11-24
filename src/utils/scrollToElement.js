// Desplaza SOLO el contenedor indicado (scrollIntoView podría mover también contenedores padres
// y descolocar toda la pantalla).
export const scrollElementInContainer = (container, element, { center = true, smooth = true } = {}) => {
  if (!container || !element) return;
  const containerRect = container.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  const offset = elementRect.top - containerRect.top + container.scrollTop;
  const top = center ? offset - container.clientHeight / 2 + elementRect.height / 2 : offset;
  container.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
};

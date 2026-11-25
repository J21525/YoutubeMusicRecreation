// Números de página a mostrar: siempre la primera, la última y las cercanas a la actual.
// Los huecos se representan con 'gap-start' / 'gap-end' (puntos suspensivos).
export const getPageNumbers = (page, pageCount) => {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const numbers = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(pageCount - 1, page + 1);
  if (from > 2) numbers.push('gap-start');
  for (let number = from; number <= to; number += 1) numbers.push(number);
  if (to < pageCount - 1) numbers.push('gap-end');
  numbers.push(pageCount);
  return numbers;
};

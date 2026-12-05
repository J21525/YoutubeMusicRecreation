// ¿El navegador indica ahorro de datos o una conexión realmente mala (2G)? Solo eso cuenta.
// Antes también se miraba la velocidad estimada ("downlink") y el tipo 3G, pero los navegadores los calculan con el
// tráfico reciente y en redes locales o con poco uso dan valores bajos aunque la conexión sea buena. La protección
// contra conexiones lentas de verdad es otra: si el video se traba varias veces seguidas, se pausa solo.
export const isSlowConnection = () => {
  if (typeof navigator === 'undefined' || !navigator.connection) return false;
  const { saveData, effectiveType } = navigator.connection;
  return saveData === true || effectiveType === 'slow-2g' || effectiveType === '2g';
};

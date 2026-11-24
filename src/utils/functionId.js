// react-query necesita claves que se puedan comparar. Las funciones no se pueden serializar,
// así que a cada función de carga le asignamos un identificador estable.
const functionIds = new WeakMap();
let nextId = 0;

export const getFunctionId = (fn) => {
  if (!functionIds.has(fn)) {
    functionIds.set(fn, `fn${nextId}`);
    nextId += 1;
  }
  return functionIds.get(fn);
};

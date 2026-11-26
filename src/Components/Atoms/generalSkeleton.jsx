import '../Atoms/generalSkeleton.css';

// Bloque "esqueleto" con brillo animado: marca un dato que todavía no ha cargado.
// forma: line | block | circle
function AtomoSkeleton({ forma = 'line', width, height, className = '' }) {
  return (
    <span
      className={`skeleton skeleton-${forma} ${className}`.trim()}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export default AtomoSkeleton;

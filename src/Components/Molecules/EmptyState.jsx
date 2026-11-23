import '../Molecules/EmptyState.css';

// Mensaje para estados de carga, error o lista vacía
function EmptyState({ message }) {
  return <p className="estado-mensaje">{message}</p>;
}

export default EmptyState;

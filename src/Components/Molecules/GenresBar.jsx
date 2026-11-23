import AtomoBoton from '../Atoms/generalbutton.jsx';
import '../Molecules/GenresBar.css';

// chips: [{ id, label }]. Al pulsar el chip activo se "deselecciona" (onSelect recibe null).
function BarraGeneros({ chips = [], activeId = null, onSelect, ariaLabel = 'Filtros' }) {
  if (chips.length === 0) return null;

  return (
    <nav className="barra" aria-label={ariaLabel}>
      {chips.map((chip) => (
        <AtomoBoton
          key={chip.id}
          texto={chip.label}
          tipo="barra"
          activo={activeId === chip.id}
          onClick={() => onSelect?.(activeId === chip.id ? null : chip.id)}
        />
      ))}
    </nav>
  );
}

export default BarraGeneros;

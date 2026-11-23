import AtomoInput from '../Atoms/generalInput.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import '../Molecules/BarraBusqueda.css';

function BarraBusqueda({ value, onChange, onSubmit }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form className="contenedor-busqueda" role="search" onSubmit={handleSubmit}>
      <span className="icono-lupa">
        <AtomoIcono nombre="search" tamano={20} />
      </span>
      <AtomoInput
        placeholder="Buscar canciones, álbumes, artistas o listas"
        etiqueta="Buscar"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <AtomoIconButton
          icono="close"
          etiqueta="Borrar búsqueda"
          tamano={18}
          onClick={() => onChange('')}
        />
      )}
    </form>
  );
}

export default BarraBusqueda;

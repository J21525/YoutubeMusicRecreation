import { useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import '../Molecules/GenresBar.css';
const ejemplos = [
  'Actívate',
  'Para sentirte bien',
  'Relajación',
  'Entrenamiento',
  'Fiesta',
  'Viaje diario',
  'Romance',
  'Triste',
  'Concentración',
  'Sueño',
];

function BarraGeneros({ valores = ejemplos, alSeleccionar }) {
  const [seleccionado, setSeleccionado] = useState(null);
  const manejarClick = (etiqueta) => {
    const nuevo = seleccionado === etiqueta ? null : etiqueta;
    setSeleccionado(nuevo);
    if (alSeleccionar) 
        alSeleccionar(nuevo);
  };

  return (
    <nav className="barra" aria-label="Géneros y Estados de Ánimos">
      {valores.map((etiqueta) => (
        <AtomoBoton
          key={etiqueta}
          texto={etiqueta}
          tipo="barra"
          activo={seleccionado === etiqueta}
          onClick={() => manejarClick(etiqueta)}
        />
      ))}
    </nav>
  );
}

export default BarraGeneros;
import CarruselMusica from '../Components/Organisms/MusicCarrusel.jsx';
import { useMusicList } from '../hooks/useMusicList.js';

function HomeSection({ title, fetchData, mapper, onPlayItem }) {
  const { items, isLoading, error } = useMusicList(fetchData, mapper);

  if (isLoading) return <p>Cargando {title}...</p>;
  if (error) return <p>No se pudo cargar {title}.</p>;
  if (items.length === 0) return null;

  return (
    <CarruselMusica
      tituloSeccion={title}
      canciones={items}
      onPlayItem={(item) => onPlayItem(item, items)}
    />
  );
}

export default HomeSection;
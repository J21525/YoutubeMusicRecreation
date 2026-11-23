import CarruselMusica from '../Components/Organisms/MusicCarrusel.jsx';
import EmptyState from '../Components/Molecules/EmptyState.jsx';
import { useMusicList } from '../hooks/useMusicList.js';

function HomeSection({ title, fetchData, mapper, onPlayItem }) {
  const { items, isLoading, error } = useMusicList(fetchData, mapper);

  if (isLoading) return <EmptyState message={`Cargando ${title}...`} />;
  if (error) return <EmptyState message={`No se pudo cargar ${title}.`} />;
  if (items.length === 0) return null; // si no hay nada, no mostramos la sección

  return <CarruselMusica tituloSeccion={title} canciones={items} onPlayItem={onPlayItem} />;
}

export default HomeSection;

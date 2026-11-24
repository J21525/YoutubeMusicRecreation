import CarruselMusica from './MusicCarrusel.jsx';
import SelecionRapidaOrganismo from './selecionRapidaOrganismo.jsx';
import ArtistShelf from './ArtistShelf.jsx';
import MixShelf from './MixShelf.jsx';
import FeedSkeleton from '../Molecules/FeedSkeleton.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';

// Una sección del feed. Pide sus datos solo cuando aparece en pantalla y se oculta si no hay nada que mostrar.
function FeedSection({ section, onPlayItem, onPlayAll }) {
  const { data, error, isLoading } = useRemoteData(section.load, null);

  if (isLoading) return <FeedSkeleton />;
  if (error) {
    console.error(`Feed section "${section.id}" failed`, error);
    return null;
  }
  if (!data || data.items.length === 0) return null;

  switch (section.kind) {
    case 'quickPicks':
      return (
        <SelecionRapidaOrganismo
          tituloSeccion={data.title}
          subtitulo={data.subtitle}
          canciones={data.items}
          onPlayItem={onPlayItem}
          onPlayAll={onPlayAll}
        />
      );
    case 'artists':
      return <ArtistShelf title={data.title} subtitle={data.subtitle} items={data.items} />;
    case 'mixes':
      return <MixShelf title={data.title} subtitle={data.subtitle} items={data.items} />;
    default:
      return (
        <CarruselMusica
          tituloSeccion={data.title}
          subtitulo={data.subtitle}
          canciones={data.items}
          onPlayItem={onPlayItem}
        />
      );
  }
}

export default FeedSection;

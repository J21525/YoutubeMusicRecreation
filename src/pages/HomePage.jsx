import BarraGeneros from '../Components/Molecules/GenresBar.jsx';
import HomeSection from './HomeSection.jsx';
import { HOME_SECTIONS } from '../config/homeSections.js';
import { usePlayer } from '../hooks/usePlayer.js';

function HomePage({ estaLogueado }) {
  const { playItem } = usePlayer();

  const visibleSections = HOME_SECTIONS.filter(
    (section) => estaLogueado || !section.requiresLogin
  );

  return (
    <>
      <BarraGeneros alSeleccionar={(activo) => console.log('Chip activo:', activo)} />
      <div className="lista-secciones">
        {visibleSections.map((section) => (
          <HomeSection
            key={section.id}
            title={section.title}
            fetchData={section.fetchData}
            mapper={section.mapper}
            onPlayItem={playItem}
          />
        ))}
      </div>
    </>
  );
}

export default HomePage;
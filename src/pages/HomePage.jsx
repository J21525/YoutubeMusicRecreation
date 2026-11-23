import GenreChips from './GenreChips.jsx';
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
      <GenreChips />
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

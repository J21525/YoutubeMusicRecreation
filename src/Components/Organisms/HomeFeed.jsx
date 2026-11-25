import { useState } from 'react';
import FeedSection from './FeedSection.jsx';
import InfiniteSentinel from '../Molecules/InfiniteSentinel.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoTexto from '../Atoms/generalText.jsx';
import {
  FEED_SECTION_BY_ID,
  FIXED_FEED_SECTIONS,
  loadFeedOrder,
} from '../../config/feedSections.js';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { usePlayer } from '../../hooks/usePlayer.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useReloadData } from '../../hooks/useReloadData.js';
import '../Organisms/HomeFeed.css';

// Las 4 secciones fijas se ven de entrada; el resto se genera al ir bajando
const INITIAL_SECTIONS = FIXED_FEED_SECTIONS.length;
const SECTIONS_PER_BATCH = 2;

// Feed infinito: empieza con unas pocas secciones y, al acercarse al final de la página,
// genera las siguientes. Cada una pide sus datos solo cuando se monta.
function HomeFeed() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_SECTIONS);
  const { playItem, playQueue } = usePlayer();
  const { settings } = useSettings();
  const { reload, isReloading } = useReloadData();

  // Primero las fijas; después las demás en un orden que cambia en cada recarga
  const { data: dynamicOrder } = useRemoteData(loadFeedOrder, null);
  const sections = [
    ...FIXED_FEED_SECTIONS,
    ...(dynamicOrder ?? []).map((id) => FEED_SECTION_BY_ID[id]).filter(Boolean),
  ];

  const hasMore = visibleCount < sections.length;
  const showMore = () =>
    setVisibleCount((count) => Math.min(count + SECTIONS_PER_BATCH, sections.length));

  const handlePlayAll = (cards) => playQueue(cards.map((card) => card.track));

  return (
    <div className="home-feed">
      {sections.slice(0, visibleCount).map((section) => (
        <FeedSection
          key={section.id}
          section={section}
          onPlayItem={playItem}
          onPlayAll={handlePlayAll}
        />
      ))}

      <InfiniteSentinel hasMore={hasMore} onVisible={showMore} />

      {!hasMore && (
        <div className="home-feed-end">
          <AtomoTexto texto="Has llegado al final de tus recomendaciones." />
          {settings.useCache && (
            <AtomoBoton
              texto={isReloading ? 'Recargando...' : 'Recargar recomendaciones'}
              tipo="secundario"
              icono="refresh"
              disabled={isReloading}
              onClick={reload}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default HomeFeed;

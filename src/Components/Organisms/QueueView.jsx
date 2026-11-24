import { useEffect, useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QueueItem from '../Molecules/QueueItem.jsx';
import InfiniteSentinel from '../Molecules/InfiniteSentinel.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { scrollElementInContainer } from '../../utils/scrollToElement.js';
import '../Organisms/QueueView.css';

const PAGE_SIZE = 100;

// Cola de reproducción. Solo dibuja de 100 en 100 para que colas enormes no ralenticen la página.
function QueueView() {
  const { queue, currentIndex, playAt, removeFromQueue, clearQueue } = usePlayer();
  const [visibleCount, setVisibleCount] = useState(() => Math.max(PAGE_SIZE, currentIndex + 20));
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);

  // Al abrir la cola (o cambiar de canción) se muestra la que está sonando
  useEffect(() => {
    scrollElementInContainer(scrollRef.current, activeItemRef.current, { smooth: false });
  }, [currentIndex]);

  return (
    <div className="queue-view">
      <div className="queue-view-header">
        <AtomoTexto texto={`${queue.length} ${queue.length === 1 ? 'canción' : 'canciones'}`} />
        <AtomoBoton texto="Limpiar" tipo="secundario" disabled={queue.length <= 1} onClick={clearQueue} />
      </div>

      <div className="queue-view-scroll" ref={scrollRef}>
        <ul className="panel-list">
          {queue.slice(0, visibleCount).map((track, index) => (
            <QueueItem
              key={`${track.id}-${index}`}
              ref={index === currentIndex ? activeItemRef : null}
              track={track}
              isActive={index === currentIndex}
              onSelect={() => playAt(index)}
              onRemove={() => removeFromQueue(index)}
            />
          ))}
        </ul>
        <InfiniteSentinel
          hasMore={visibleCount < queue.length}
          onVisible={() => setVisibleCount((count) => count + PAGE_SIZE)}
        />
      </div>
    </div>
  );
}

export default QueueView;

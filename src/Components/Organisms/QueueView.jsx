import { useEffect, useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QueueItem from '../Molecules/QueueItem.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { scrollElementInContainer } from '../../utils/scrollToElement.js';
import '../Organisms/QueueView.css';

// Cola de reproducción. Los elementos fuera de pantalla no se pintan (content-visibility),
// así que colas muy largas siguen siendo fluidas sin carga progresiva.
function QueueView() {
  const { queue, currentIndex, playAt, removeFromQueue, clearQueue } = usePlayer();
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
          {queue.map((track, index) => (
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
      </div>
    </div>
  );
}

export default QueueView;

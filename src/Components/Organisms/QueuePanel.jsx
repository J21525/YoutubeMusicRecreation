import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import QueueItem from '../Molecules/QueueItem.jsx';
import '../Organisms/SidePanel.css';

function QueuePanel({ queue, currentIndex, onSelect, onRemove, onClear }) {
  return (
    <aside className="side-panel" aria-label="Cola de reproducción">
      <div className="side-panel-header">
        <AtomoTexto texto="Cola de reproducción" tipo="cancion" />
        <AtomoBoton texto="Limpiar" tipo="secundario" disabled={queue.length <= 1} onClick={onClear} />
      </div>
      <AtomoTexto texto={`${queue.length} ${queue.length === 1 ? 'canción' : 'canciones'}`} />

      <ul className="panel-list">
        {queue.map((track, index) => (
          <QueueItem
            key={`${track.id}-${index}`}
            track={track}
            isActive={index === currentIndex}
            onSelect={() => onSelect(index)}
            onRemove={() => onRemove(index)}
          />
        ))}
      </ul>
    </aside>
  );
}

export default QueuePanel;

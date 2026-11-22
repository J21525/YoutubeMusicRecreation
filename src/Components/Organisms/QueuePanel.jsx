import AtomoTexto from '../Atoms/generalText.jsx';
import QueueItem from '../Molecules/QueueItem.jsx';
import '../Organisms/SidePanel.css';

function QueuePanel({ queue, currentIndex, onSelect }) {
  return (
    <aside className="side-panel">
      <AtomoTexto texto="A continuación" tipo="cancion" />
      <ul className="panel-list">
        {queue.map((track, index) => (
          <QueueItem
            key={`${track.id}-${index}`}
            track={track}
            isActive={index === currentIndex}
            onSelect={() => onSelect(index)}
          />
        ))}
      </ul>
    </aside>
  );
}

export default QueuePanel;
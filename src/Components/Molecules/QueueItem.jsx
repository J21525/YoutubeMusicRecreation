import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import { formatTime } from '../../utils/formatTime.js';
import '../Molecules/QueueItem.css';

function QueueItem({ track, isActive, onSelect, onRemove, ref }) {
  const handleClick = (event) => {
    if (event.target.closest('button')) return;
    onSelect();
  };

  return (
    <li ref={ref} className={`queue-item${isActive ? ' activo' : ''}`} onClick={handleClick}>
      <AtomoLazyImage className="queue-item-cover" src={track.coverUrl} />
      <div className="queue-item-info">
        <AtomoTexto texto={track.title} tipo="cancion" />
        <AtomoTexto texto={track.artist} />
      </div>
      <span className="queue-item-duration">{formatTime(track.duration)}</span>
      {onRemove && (
        <AtomoIconButton icono="close" etiqueta="Quitar de la cola" tamano={18} onClick={onRemove} />
      )}
    </li>
  );
}

export default QueueItem;

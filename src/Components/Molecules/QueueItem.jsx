import AtomoTexto from '../Atoms/generalText.jsx';
import { formatTime } from '../../utils/formatTime.js';
import '../Molecules/QueueItem.css';

function QueueItem({ track, isActive, onSelect }) {
  return (
    <li className={`queue-item${isActive ? ' activo' : ''}`} onClick={onSelect}>
      <img className="queue-item-cover" src={track.coverUrl} alt={track.title} />
      <div className="queue-item-info">
        <AtomoTexto texto={track.title} tipo="cancion" />
        <AtomoTexto texto={track.artist} />
      </div>
      <span className="queue-item-duration">{formatTime(track.duration)}</span>
    </li>
  );
}

export default QueueItem;
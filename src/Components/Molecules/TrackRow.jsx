import AtomoTexto from '../Atoms/generalText.jsx';
import { formatTime } from '../../utils/formatTime.js';
import '../Molecules/TrackRow.css';

function TrackRow({ number, title, artist, duration, isActive, onPlay }) {
  return (
    <li className={`track-row${isActive ? ' activo' : ''}`} onClick={onPlay}>
      <span className="track-row-number">{number}</span>
      <div className="track-row-info">
        <AtomoTexto texto={title} tipo="cancion" />
        <AtomoTexto texto={artist} />
      </div>
      <span className="track-row-duration">{formatTime(duration)}</span>
    </li>
  );
}

export default TrackRow;
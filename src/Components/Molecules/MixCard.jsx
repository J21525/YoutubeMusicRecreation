import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Molecules/MixCard.css';

// Tarjeta de una cola automática. El color sale del título, así cada mix mantiene el suyo.
const hueFromText = (text) => [...text].reduce((total, char) => (total * 31 + char.charCodeAt(0)) % 360, 7);

function MixCard({ title, description, isLoading, onPlay }) {
  const hue = hueFromText(title);

  return (
    <button
      type="button"
      className="mix-card"
      style={{ '--mix-hue': hue }}
      onClick={onPlay}
      disabled={isLoading}
      aria-label={`Reproducir ${title}`}
    >
      <span className="mix-card-icon">
        <AtomoIcono nombre="sparkle" tamano={22} />
      </span>
      <span className="mix-card-title">{title}</span>
      <span className="mix-card-description">{description}</span>
      <span className="mix-card-play">
        <AtomoIcono nombre={isLoading ? 'refresh' : 'play'} tamano={22} />
      </span>
    </button>
  );
}

export default MixCard;

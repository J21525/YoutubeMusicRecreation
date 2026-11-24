import '../Molecules/FeedSkeleton.css';

// Marcador mientras carga una sección del feed. Reserva el espacio para que la página no "salte".
function FeedSkeleton() {
  return (
    <div className="feed-skeleton" aria-hidden="true">
      <div className="feed-skeleton-title" />
      <div className="feed-skeleton-row">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="feed-skeleton-card" />
        ))}
      </div>
    </div>
  );
}

export default FeedSkeleton;

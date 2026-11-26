import '../Molecules/StatCard.css';

// Un número grande con su etiqueta (canciones, minutos, artistas...)
function StatCard({ label, value, hint }) {
  return (
    <div className="stat-card">
      <span className="stat-card-value">{value}</span>
      <span className="stat-card-label">{label}</span>
      {hint && <span className="stat-card-hint">{hint}</span>}
    </div>
  );
}

export default StatCard;

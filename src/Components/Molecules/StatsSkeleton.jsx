import AtomoSkeleton from '../Atoms/generalSkeleton.jsx';
import '../Molecules/StatCard.css';

// Esqueleto de la página de estadísticas mientras se calculan los datos
function StatsSkeleton() {
  return (
    <div className="stats-skeleton" role="status" aria-label="Calculando estadísticas">
      <div className="stats-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <AtomoSkeleton key={index} forma="block" height={96} />
        ))}
      </div>
      <AtomoSkeleton forma="block" height={220} />
      <AtomoSkeleton forma="block" height={220} />
    </div>
  );
}

export default StatsSkeleton;

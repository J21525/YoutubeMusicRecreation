import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import '../Molecules/TopResultCard.css';

// Tarjeta destacada de la búsqueda: portada, título, subtítulo y acciones (children)
function TopResultCard({ cover, coverShape = 'square', title, subtitle, children }) {
  return (
    <section className="top-result">
      <AtomoLazyImage className={`top-result-cover ${coverShape}`} src={cover} />
      <div className="top-result-info">
        <AtomoTexto texto={title} tipo="seccion" />
        <AtomoTexto texto={subtitle} />
      </div>
      <div className="top-result-actions">{children}</div>
    </section>
  );
}

export default TopResultCard;

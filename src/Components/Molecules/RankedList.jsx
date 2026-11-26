import { Link } from 'react-router-dom';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import '../Molecules/RankedList.css';

// Lista numerada con portada: canciones, artistas o álbumes más escuchados.
// items: [{ key, title, subtitle?, cover?, to?, valueLabel, round? }]
function RankedList({ items, emptyText = 'Sin datos todavía.' }) {
  if (items.length === 0) return <p className="ranked-list-empty">{emptyText}</p>;

  return (
    <ol className="ranked-list">
      {items.map((item, index) => (
        <li key={item.key} className="ranked-list-item">
          <span className="ranked-list-position">{index + 1}</span>
          <AtomoLazyImage className={`ranked-list-cover${item.round ? ' round' : ''}`} src={item.cover} />
          <div className="ranked-list-text">
            {item.to ? (
              <Link to={item.to} className="ranked-list-title">
                {item.title}
              </Link>
            ) : (
              <span className="ranked-list-title">{item.title}</span>
            )}
            {item.subtitle && <span className="ranked-list-subtitle">{item.subtitle}</span>}
          </div>
          <span className="ranked-list-value">{item.valueLabel}</span>
        </li>
      ))}
    </ol>
  );
}

export default RankedList;

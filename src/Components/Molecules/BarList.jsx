import { Link } from 'react-router-dom';
import '../Molecules/BarList.css';

// Barras horizontales comparables: la más larga es la de mayor valor.
// items: [{ key, label, value, valueLabel?, to? }]
function BarList({ items, emptyText = 'Sin datos todavía.' }) {
  if (items.length === 0) return <p className="bar-list-empty">{emptyText}</p>;
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul className="bar-list">
      {items.map((item) => (
        <li key={item.key ?? item.label} className="bar-list-item">
          <div className="bar-list-head">
            {item.to ? (
              <Link to={item.to} className="bar-list-label">
                {item.label}
              </Link>
            ) : (
              <span className="bar-list-label">{item.label}</span>
            )}
            <span className="bar-list-value">{item.valueLabel ?? item.value.toLocaleString('es')}</span>
          </div>
          <div className="bar-list-track">
            <div className="bar-list-fill" style={{ width: `${Math.max(2, (item.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default BarList;

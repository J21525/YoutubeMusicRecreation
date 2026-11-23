import { Link } from 'react-router-dom';
import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/TagList.css';

// items: [{ id, label, to? }]. Si trae "to" la etiqueta es un enlace.
function TagList({ title, items }) {
  if (!items || items.length === 0) return null;

  return (
    <section className="tag-list-block">
      <AtomoTexto texto={title} tipo="etiqueta" />
      <ul className="tag-list">
        {items.map((item) => (
          <li key={item.id}>
            {item.to ? (
              <Link to={item.to} className="tag-pill">
                {item.label}
              </Link>
            ) : (
              <span className="tag-pill">{item.label}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TagList;

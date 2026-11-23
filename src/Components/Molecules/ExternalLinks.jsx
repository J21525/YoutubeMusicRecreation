import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import '../Molecules/ExternalLinks.css';

// links: [{ id, label, url }]
function ExternalLinks({ links, title = 'Enlaces externos' }) {
  if (!links || links.length === 0) return null;

  return (
    <section className="external-links">
      <AtomoTexto texto={title} tipo="etiqueta" />
      <ul className="external-links-list">
        {links.map((link) => (
          <li key={link.id}>
            <a href={link.url} target="_blank" rel="noreferrer noopener" className="pill-link">
              {link.label}
              <AtomoIcono nombre="external-link" tamano={14} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ExternalLinks;

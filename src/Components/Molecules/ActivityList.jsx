import { Link } from 'react-router-dom';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import { groupByDay, relativeTime } from '../../utils/timeLabels.js';
import '../Molecules/ActivityList.css';

// Lista de actividad agrupada por día. items: [{ key, ts, title, subtitle?, cover?, round?, to?, onPlay?, meta? }]
function ActivityList({ items, emptyText }) {
  if (items.length === 0) return <p className="activity-empty">{emptyText}</p>;

  return (
    <div className="activity-list">
      {groupByDay(items, (item) => item.ts).map((group) => (
        <section key={group.label} className="activity-group">
          <h3 className="activity-group-title">{group.label}</h3>
          <ul className="activity-rows">
            {group.items.map((item) => {
              const content = (
                <>
                  <AtomoLazyImage className={`activity-cover${item.round ? ' round' : ''}`} src={item.cover} />
                  <span className="activity-text">
                    <span className="activity-title">{item.title}</span>
                    {item.subtitle && <span className="activity-subtitle">{item.subtitle}</span>}
                  </span>
                  <span className="activity-meta">
                    {item.meta && <span>{item.meta}</span>}
                    <span>{relativeTime(item.ts)}</span>
                  </span>
                </>
              );
              return (
                <li key={item.key}>
                  {item.to ? (
                    <Link to={item.to} className="activity-row">
                      {content}
                    </Link>
                  ) : (
                    <button type="button" className="activity-row" onClick={item.onPlay}>
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default ActivityList;

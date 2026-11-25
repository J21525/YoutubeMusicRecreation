import AtomoTexto from '../Atoms/generalText.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { getSongDetails } from '../../services/musicService.js';
import { buildDetailSections } from '../../utils/songDetails.js';
import '../Organisms/NowPlayingPanels.css';
import '../Organisms/TrackDetailsView.css';

// Todos los datos de la pista tal como los guarda Navidrome: etiquetas, audio, archivo,
// estadísticas e identificadores.
function TrackDetailsView({ track }) {
  const { data: song, isLoading, error } = useRemoteData(getSongDetails, track.id);
  const sections = buildDetailSections(song);
  const totalFields = sections.reduce((total, section) => total + section.rows.length, 0);

  return (
    <div className="np-panel">
      <div className="np-panel-header">
        <div>
          <h3 className="np-panel-title">Datos de la pista</h3>
          {song && <AtomoTexto texto={`${totalFields} datos guardados en el servidor`} />}
        </div>
      </div>

      {isLoading && <AtomoTexto texto="Cargando datos..." />}
      {error && !song && <AtomoTexto texto="No se pudieron cargar los datos de la pista." />}

      {sections.map((section) => (
        <section key={section.title} className="np-card">
          <h4 className="np-card-title">{section.title}</h4>
          <dl className="track-details-list">
            {section.rows.map((row) => (
              <div key={row.key} className={`track-details-row${row.long ? ' long' : ''}`}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

export default TrackDetailsView;

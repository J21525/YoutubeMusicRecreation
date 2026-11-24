import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import LyricsView from './LyricsView.jsx';
import QueueView from './QueueView.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useUi } from '../../hooks/useUi.js';
import '../Organisms/SidePanel.css';

// Panel lateral con la letra o la cola. Forma parte de la cuadrícula de la app (no flota encima),
// así que el contenido principal se reduce para hacerle sitio en vez de quedar tapado.
function SidePanel() {
  const { sidePanel, closeSidePanel } = useUi();
  const { currentTrack: track } = usePlayer();
  const { currentTime, seekTo } = usePlayback();

  if (!sidePanel || !track) return null;

  const isLyrics = sidePanel === 'lyrics';

  return (
    <aside className="side-panel" aria-label={isLyrics ? 'Letra' : 'Cola de reproducción'}>
      <div className="side-panel-header">
        <div className="side-panel-title">
          <AtomoTexto texto={isLyrics ? 'Letra' : 'Cola de reproducción'} tipo="seccion" />
          {isLyrics && <AtomoTexto texto={`${track.title} · ${track.artist}`} />}
        </div>
        <AtomoIconButton icono="close" etiqueta="Cerrar panel" onClick={closeSidePanel} />
      </div>

      <div className="side-panel-body">
        {isLyrics ? (
          <LyricsView trackId={track.id} currentTime={currentTime} onSeek={seekTo} />
        ) : (
          <QueueView />
        )}
      </div>
    </aside>
  );
}

export default SidePanel;

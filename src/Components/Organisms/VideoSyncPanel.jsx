import { useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import StatCard from '../Molecules/StatCard.jsx';
import { useVideoLibrary } from '../../hooks/useVideoLibrary.js';
import { cancelVideoSyncWork, runVideoSync } from '../../plugins/videoSync/index.js';
import { getCatalogInfo } from '../../services/musicVideoService.js';
import { readSyncMap, summarizeVideos } from '../../services/videoSyncStore.js';
import { formatDuration } from '../../utils/statsAggregation.js';
import { relativeTime } from '../../utils/timeLabels.js';
import '../Organisms/VideoSyncPanel.css';

const STATUS_LABELS = {
  ok: 'Sincronizado',
  low: 'Poco seguro',
  'no-song': 'Sin canción',
  failed: 'Con error',
  manual: 'Manual (etiquetas)',
};

const PHASE_LABELS = { scan: 'Buscando videos', probe: 'Leyendo duración y miniaturas', analyze: 'Analizando audio', done: 'Terminado' };

const number = (value) => value.toLocaleString('es');

// Panel "Videos musicales" de Estadísticas → Biblioteca: cuántos videos hay, cuánto duran y el botón de sincronizar
function VideoSyncPanel() {
  const { index, refreshIndex } = useVideoLibrary();
  const [progress, setProgress] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState('');
  const [, setRevision] = useState(0); // se sube cada vez que el plugin guarda algo, para releer los datos
  const abortRef = useRef(null);

  const entries = index?.entries ?? [];
  const summary = summarizeVideos(entries);
  const syncMap = readSyncMap();
  const catalog = getCatalogInfo();

  const start = async (mode) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsRunning(true);
    setMessage('');
    try {
      const result = await runVideoSync({
        mode,
        signal: controller.signal,
        onProgress: (event) => {
          setProgress(event);
          if (event.changed) setRevision((value) => value + 1);
        },
        onCatalogChanged: refreshIndex,
      });
      setMessage(`Listo: ${result.analyzed} analizados, ${result.ok} sincronizados, ${result.low} poco seguros, ${result.noSong} sin canción, ${result.failed} con error.`);
    } catch (error) {
      setMessage(error.name === 'AbortError' ? 'Sincronización cancelada. Lo ya analizado se conserva.' : `Se detuvo: ${error.message}`);
    } finally {
      cancelVideoSyncWork();
      setIsRunning(false);
      setProgress(null);
      setRevision((value) => value + 1);
    }
  };

  const percent = progress?.total ? Math.round((progress.index / progress.total) * 100) : null;
  const problems = entries.filter((entry) => ['low', 'failed', 'no-song'].includes(syncMap[entry.key]?.status));

  return (
    <section className="video-sync-panel">
      <AtomoTexto texto="Videos musicales" tipo="seccion" />

      <div className="stats-grid">
        <StatCard label="Videos en la biblioteca" value={number(summary.count)} />
        <StatCard
          label="Duración total"
          value={summary.knownCount > 0 ? formatDuration(Math.round(summary.knownDuration / 60)) : '—'}
          hint={summary.knownCount < summary.count ? `Medida en ${summary.knownCount} de ${summary.count}` : undefined}
        />
        <StatCard label="Sincronizados" value={number(summary.ok + summary.manual)} hint={summary.manual > 0 ? `${summary.manual} con etiquetas` : undefined} />
        <StatCard label="Pendientes" value={number(summary.pending)} />
        <StatCard label="Requieren atención" value={number(summary.low + summary.noSong + summary.failed)} />
      </div>

      <AtomoTexto
        texto={
          catalog.fetchedAt
            ? `Última sincronización: ${relativeTime(catalog.fetchedAt)}. La app no busca videos nuevos por su cuenta: pulsa «Sincronizar» después de agregar archivos.`
            : 'Todavía no se han buscado videos. Pulsa «Sincronizar» para recorrer la carpeta MusicVideos.'
        }
      />

      <div className="video-sync-actions">
        <AtomoBoton texto="Sincronizar videos" tipo="primario" icono="refresh" onClick={() => start('new')} disabled={isRunning} />
        <AtomoBoton texto="Volver a analizar todos" onClick={() => start('all')} disabled={isRunning} />
        {isRunning && <AtomoBoton texto="Cancelar" onClick={() => abortRef.current?.abort()} />}
      </div>

      {isRunning && progress && (
        <div className="video-sync-progress" role="status" aria-live="polite">
          <div className="video-sync-progress-head">
            <strong>{PHASE_LABELS[progress.phase] ?? 'Trabajando'}</strong>
            {progress.total > 0 && <span>{progress.index} / {progress.total}</span>}
          </div>
          <div className="video-sync-bar">
            <div className="video-sync-bar-fill" style={{ width: `${percent ?? 8}%` }} />
          </div>
          <small>{[progress.item, progress.message].filter(Boolean).join(' · ')}</small>
        </div>
      )}

      {message && <p className="video-sync-message" role="status">{message}</p>}

      {problems.length > 0 && (
        <div className="video-sync-problems">
          <AtomoTexto texto="Videos que requieren atención" tipo="cancion" />
          <ul>
            {problems.map((entry) => {
              const record = syncMap[entry.key];
              return (
                <li key={entry.key}>
                  <span className="video-sync-problem-name">{entry.path.join(' / ')}</span>
                  <span className="video-sync-problem-status">{STATUS_LABELS[record.status]}</span>
                  <small>{record.message}</small>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <AtomoTexto texto="El análisis compara el audio de cada video con el de su canción en Navidrome (se calcula en tu navegador) y guarda el desfase y la velocidad. Los videos no se reproducen durante el proceso." />
    </section>
  );
}

export default VideoSyncPanel;

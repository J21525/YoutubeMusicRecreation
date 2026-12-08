import { useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import VideoSlot from './VideoSlot.jsx';
import { SYNC_ADJUST_STEPS } from '../../config/musicVideos.js';
import { useSharedVideo } from '../../hooks/useSharedVideo.js';
import '../Organisms/MusicVideoPlayer.css';

// Video musical con su ajuste manual de sincronía (se recuerda por archivo). Se usa en la columna izquierda
// ("inline") y en la vista de video que ocupa las dos columnas ("full").
function MusicVideoPlayer({ video, poster, variant = 'inline', className = '' }) {
  const { getAdjust, setAdjust } = useSharedVideo();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const adjust = getAdjust(video.key);

  const changeAdjust = (delta) => setAdjust(video.key, delta === 0 ? 0 : Math.round((adjust + delta) * 10) / 10);

  return (
    <div className={`music-video ${className}`.trim()}>
      <VideoSlot video={video} poster={poster} variant={variant} />

      <button type="button" className="music-video-sync-toggle" onClick={() => setIsPanelOpen((open) => !open)}>
        {isPanelOpen ? 'Ocultar sincronía' : `Sincronía${adjust !== 0 ? ` (${adjust > 0 ? '+' : ''}${adjust.toFixed(1)} s)` : ''}`}
      </button>

      {isPanelOpen && (
        <div className="music-video-sync" role="group" aria-label="Sincronía del video">
          {SYNC_ADJUST_STEPS.map((step) => (
            <AtomoBoton key={step} texto={`${step > 0 ? '+' : ''}${step} s`} onClick={() => changeAdjust(step)} />
          ))}
          <AtomoBoton texto="Restablecer" onClick={() => changeAdjust(0)} />
          <p className="music-video-sync-help">+ adelanta el video, − lo atrasa. Se suma a la sincronía automática y se recuerda para este archivo.</p>
        </div>
      )}
    </div>
  );
}

export default MusicVideoPlayer;

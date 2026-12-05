import { useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import VideoSurface from './VideoSurface.jsx';
import { SYNC_ADJUST_STEPS } from '../../config/musicVideos.js';
import { readVideoAdjust, saveVideoAdjust } from '../../services/musicVideoService.js';
import '../Organisms/MusicVideoPlayer.css';

// Video musical con su ajuste manual de sincronía (se recuerda por archivo). Se usa en la columna izquierda
// y en la vista "Video" del lado derecho de la pantalla de reproducción.
function MusicVideoPlayer({ video, poster, getAudio, className = '' }) {
  const [adjust, setAdjust] = useState(() => readVideoAdjust(video.fileName));
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const changeAdjust = (delta) => {
    const next = delta === 0 ? 0 : Math.round((adjust + delta) * 10) / 10;
    setAdjust(next);
    saveVideoAdjust(video.fileName, next);
  };

  return (
    <div className={`music-video ${className}`.trim()}>
      <VideoSurface video={video} poster={poster} getAudio={getAudio} adjust={adjust} />

      <button type="button" className="music-video-sync-toggle" onClick={() => setIsPanelOpen((open) => !open)}>
        {isPanelOpen ? 'Ocultar sincronía' : `Sincronía${adjust !== 0 ? ` (${adjust > 0 ? '+' : ''}${adjust.toFixed(1)} s)` : ''}`}
      </button>

      {isPanelOpen && (
        <div className="music-video-sync" role="group" aria-label="Sincronía del video">
          {SYNC_ADJUST_STEPS.map((step) => (
            <AtomoBoton key={step} texto={`${step > 0 ? '+' : ''}${step} s`} onClick={() => changeAdjust(step)} />
          ))}
          <AtomoBoton texto="Restablecer" onClick={() => changeAdjust(0)} />
          <p className="music-video-sync-help">+ adelanta el video, − lo atrasa. Se recuerda para este archivo.</p>
        </div>
      )}
    </div>
  );
}

export default MusicVideoPlayer;

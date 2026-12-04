import { useRef, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import { SYNC_ADJUST_STEPS } from '../../config/musicVideos.js';
import { useVideoSync } from '../../hooks/useVideoSync.js';
import { readVideoAdjust, saveVideoAdjust } from '../../services/musicVideoService.js';
import '../Organisms/MusicVideoCover.css';

// Video musical en el lugar de la carátula. Sin sonido: el audio sigue siendo el de la canción de Navidrome.
// Se monta solo cuando la pantalla de reproducción está abierta, así que en modo "solo escuchar" no descarga nada.
function MusicVideoCover({ video, poster, getAudio, onAudioOnly, onFailed }) {
  const videoRef = useRef(null);
  const [adjust, setAdjust] = useState(() => readVideoAdjust(video.name));
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useVideoSync(videoRef, {
    enabled: true,
    getAudio,
    offset: video.offset + adjust,
    rate: video.rate,
    loop: video.loop,
  });

  const changeAdjust = (delta) => {
    const next = delta === 0 ? 0 : Math.round((adjust + delta) * 10) / 10;
    setAdjust(next);
    saveVideoAdjust(video.name, next);
  };

  return (
    <div className="music-video">
      <video
        ref={videoRef}
        className="music-video-player"
        src={video.url}
        poster={poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        onError={onFailed}
        aria-label="Video musical (sin audio)"
      />

      <div className="music-video-actions">
        <AtomoIconButton icono="tune" etiqueta="Ajustar sincronía del video" activo={isPanelOpen} onClick={() => setIsPanelOpen((open) => !open)} />
        <AtomoBoton texto="Solo audio" onClick={onAudioOnly} />
      </div>

      {isPanelOpen && (
        <div className="music-video-sync" role="group" aria-label="Sincronía del video">
          <span className="music-video-sync-label">
            Ajuste: {adjust > 0 ? '+' : ''}
            {adjust.toFixed(1)} s
          </span>
          {SYNC_ADJUST_STEPS.map((step) => (
            <AtomoBoton key={step} texto={`${step > 0 ? '+' : ''}${step} s`} onClick={() => changeAdjust(step)} />
          ))}
          <AtomoBoton texto="Restablecer" onClick={() => changeAdjust(0)} />
          <p className="music-video-sync-help">
            + adelanta el video, − lo atrasa. Se recuerda para este archivo.
          </p>
        </div>
      )}
    </div>
  );
}

export default MusicVideoCover;

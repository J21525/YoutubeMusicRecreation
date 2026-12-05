import { useRef, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import { useSettings } from '../../hooks/useSettings.js';
import { useVideoSync } from '../../hooks/useVideoSync.js';
import { isSlowConnection } from '../../utils/connection.js';
import '../Organisms/VideoSurface.css';

const ERROR_MESSAGES = {
  1: 'La carga del video se canceló.',
  2: 'Se cortó la descarga del video (problema de red).',
  3: 'El navegador no pudo decodificar el video: el archivo está dañado o usa un códec no compatible.',
  4: 'No se pudo abrir el video: el formato o el códec no es compatible (usa MP4 con H.264), o la ruta no se está publicando bien.',
};

const STALLS_BEFORE_SUSPEND = 3;
const STALL_WINDOW_MS = 30_000;

// Zona de video (siempre sin sonido) sincronizada con el audio. Pensada para conexiones lentas:
// - con ahorro de datos o 2G NO se descarga hasta que la persona lo pide (según "Carga del video")
// - si el video se traba 3 veces en 30 s, se suspende y se muestra la carátula con un botón para reintentar
// - opcionalmente el audio espera al video, y el video espera al audio (ajustes del usuario)
function VideoSurface({ video, poster, getAudio, adjust = 0, className = '' }) {
  const { settings } = useSettings();
  const videoRef = useRef(null);
  const stalls = useRef([]);
  const [isHolding, setIsHolding] = useState(false);
  const [suspended, setSuspended] = useState(false);
  const [errorCode, setErrorCode] = useState(null);
  // La carga se decide con la configuración ACTUAL (cambiarla surte efecto al instante); el botón "Cargar video" solo
  // autoriza este video.
  const [userAllowed, setUserAllowed] = useState(false);
  const autoAllowed =
    settings.videoLoadMode === 'always' || (settings.videoLoadMode === 'auto' && !isSlowConnection());
  const enabled = (autoAllowed || userAllowed) && !suspended && errorCode === null;

  useVideoSync(videoRef, {
    enabled,
    getAudio,
    offset: video.offset + adjust,
    rate: video.rate,
    loop: video.loop,
    audioWaitsVideo: settings.audioWaitsVideo,
    videoWaitsAudio: settings.videoWaitsAudio,
    onHoldChange: setIsHolding,
  });

  const handleWaiting = () => {
    const now = Date.now();
    stalls.current = [...stalls.current.filter((time) => now - time < STALL_WINDOW_MS), now];
    if (stalls.current.length >= STALLS_BEFORE_SUSPEND) setSuspended(true);
  };

  const retry = () => {
    stalls.current = [];
    setSuspended(false);
    setErrorCode(null);
    setUserAllowed(true);
  };

  if (errorCode !== null) {
    return (
      <div className={`video-surface video-surface-blocked ${className}`.trim()}>
        {poster && <img className="video-surface-poster" src={poster} alt="" />}
        <div className="video-surface-message">
          <p>{ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES[4]}</p>
          <small className="video-surface-detail">Error {errorCode} · {video.url}</small>
          <AtomoBoton texto="Reintentar" tipo="primario" onClick={retry} />
        </div>
      </div>
    );
  }

  if (!enabled) {
    return (
      <div className={`video-surface video-surface-blocked ${className}`.trim()}>
        {poster && <img className="video-surface-poster" src={poster} alt="" />}
        <div className="video-surface-message">
          <p>
            {suspended
              ? 'La conexión es lenta: el video se pausó para no cortar el audio.'
              : 'Video disponible. No se carga solo para ahorrar datos.'}
          </p>
          <AtomoBoton texto={suspended ? 'Reintentar video' : 'Cargar video'} tipo="primario" icono="video" onClick={retry} />
        </div>
      </div>
    );
  }

  return (
    <div className={`video-surface ${className}`.trim()}>
      <video
        ref={videoRef}
        className="video-surface-player"
        src={video.url}
        poster={poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        onError={(event) => setErrorCode(event.currentTarget.error?.code ?? 4)}
        onWaiting={handleWaiting}
        aria-label="Video musical (sin audio)"
      />
      {isHolding && (
        <div className="video-surface-hold" role="status">
          Cargando video…
        </div>
      )}
    </div>
  );
}

export default VideoSurface;

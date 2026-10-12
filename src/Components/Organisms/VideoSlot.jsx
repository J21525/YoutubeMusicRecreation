import { useId, useLayoutEffect, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import { useSharedVideo } from '../../hooks/useSharedVideo.js';
import '../Organisms/VideoSlot.css';

const ERROR_MESSAGES = {
  1: 'La carga del video se canceló.',
  2: 'Se cortó la descarga del video (problema de red).',
  3: 'El navegador no pudo decodificar el video: el archivo está dañado o usa un códec no compatible.',
  4: 'No se pudo abrir el video: el formato o el códec no es compatible (usa MP4 con H.264), o la ruta no se está publicando bien.',
};

// Ranura donde se muestra el video compartido (ver SharedVideoProvider). El <video> real es único y se mueve aquí cuando
// esta ranura es la activa. variant: 'inline' (columna izquierda) | 'full' (vista de video) | 'mini' (mini reproductor).
function VideoSlot({ video, poster, variant = 'inline', className = '' }) {
  const id = useId();
  const [container, setContainer] = useState(null);
  const { register, unregister, activeId, enabled, holding, errorCode, suspended, poster: activePoster, retry } = useSharedVideo();

  useLayoutEffect(() => {
    if (!container) return undefined;
    register({ id, container, video, poster, variant });
    return () => unregister(id);
  }, [container, id, video, poster, variant, register, unregister]);

  const isActive = activeId === id;
  const image = activePoster || poster;

  return (
    <div className={`video-slot is-${variant} ${className}`.trim()}>
      <div className="video-host" ref={setContainer} />

      {isActive && errorCode !== null && (
        <div className="video-slot-overlay">
          {image && <img className="video-slot-poster" src={image} alt="" />}
          <div className="video-slot-message">
            <p>{ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES[4]}</p>
            <small className="video-slot-detail">Error {errorCode} · {video.url}</small>
            <AtomoBoton texto="Reintentar" tipo="primario" onClick={retry} />
          </div>
        </div>
      )}

      {isActive && errorCode === null && !enabled && (
        <div className="video-slot-overlay">
          {image && <img className="video-slot-poster" src={image} alt="" />}
          <div className="video-slot-message">
            <p>
              {suspended
                ? 'La conexión es lenta: el video se pausó para no cortar el audio.'
                : 'Video disponible. No se carga solo para ahorrar datos.'}
            </p>
            <AtomoBoton texto={suspended ? 'Reintentar video' : 'Cargar video'} tipo="primario" icono="video" onClick={retry} />
          </div>
        </div>
      )}

      {isActive && holding && (
        <div className="video-slot-hold" role="status">
          Cargando video…
        </div>
      )}
    </div>
  );
}

export default VideoSlot;

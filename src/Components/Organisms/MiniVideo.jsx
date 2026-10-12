import { useEffect, useRef, useState } from 'react';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import VideoSlot from './VideoSlot.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useUi } from '../../hooks/useUi.js';
import { useVideoFor } from '../../hooks/useVideoLibrary.js';
import { dbGet, dbSet } from '../../services/appDb.js';
import '../Organisms/MiniVideo.css';

const POSITION_KEY = 'mini-video-position';
const DRAG_THRESHOLD = 5;

// Mini reproductor de video (abajo a la derecha, como YouTube). Aparece al minimizar la pantalla de reproducción
// si se estaba viendo el video. Se puede ARRASTRAR a cualquier parte de la pantalla (la posición se recuerda);
// un toque lo abre en pantalla completa y la X lo cierra (el audio sigue). Usa el mismo <video> que la pantalla grande.
function MiniVideo() {
  const { currentTrack: track } = usePlayer();
  const { settings } = useSettings();
  const { isNowPlayingOpen, openNowPlaying, isWatchingVideo, setWatchingVideo } = useUi();
  const video = useVideoFor(track);
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const [position, setPosition] = useState(() => dbGet(POSITION_KEY));

  const isVisible = Boolean(track && video && !isNowPlayingOpen && isWatchingVideo && settings.musicVideos);

  const clampToScreen = (x, y) => {
    const element = containerRef.current;
    const width = element?.offsetWidth ?? 320;
    const height = element?.offsetHeight ?? 180;
    return {
      x: Math.round(Math.min(Math.max(0, x), Math.max(0, window.innerWidth - width))),
      y: Math.round(Math.min(Math.max(0, y), Math.max(0, window.innerHeight - height))),
    };
  };

  // Si la ventana se hace más pequeña, el mini video no se queda fuera de la pantalla
  useEffect(() => {
    if (!position || !isVisible) return undefined;
    const handleResize = () => setPosition((current) => (current ? clampToScreen(current.x, current.y) : current));
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position, isVisible]);

  if (!isVisible) return null;

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    dragRef.current = { startX: event.clientX, startY: event.clientY, originX: rect.left, originY: rect.top, moved: false, last: null };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    drag.moved = true;
    drag.last = clampToScreen(drag.originX + dx, drag.originY + dy);
    setPosition(drag.last);
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    if (drag.moved) {
      if (drag.last) dbSet(POSITION_KEY, drag.last);
    } else {
      openNowPlaying(); // un toque sin arrastrar abre la pantalla completa
    }
  };

  const style = position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined;

  return (
    <div className="mini-video" ref={containerRef} style={style} role="region" aria-label="Mini reproductor de video">
      <VideoSlot key={video.key} video={video} poster={track.coverUrl} variant="mini" />
      <button
        type="button"
        className="mini-video-hit"
        aria-label="Abrir pantalla de reproducción (arrastra para mover)"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') openNowPlaying();
        }}
      />
      <div className="mini-video-actions">
        <AtomoIconButton icono="open-full" etiqueta="Abrir pantalla de reproducción" tamano={20} onClick={openNowPlaying} />
        <AtomoIconButton icono="close" etiqueta="Cerrar mini video" tamano={20} onClick={() => setWatchingVideo(false)} />
      </div>
    </div>
  );
}

export default MiniVideo;

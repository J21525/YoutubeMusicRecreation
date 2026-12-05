import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import VideoSurface from './VideoSurface.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useUi } from '../../hooks/useUi.js';
import { useVideoFor } from '../../hooks/useVideoLibrary.js';
import { readVideoAdjust } from '../../services/musicVideoService.js';
import '../Organisms/MiniVideo.css';

// Mini reproductor de video (abajo a la derecha, como YouTube). Aparece al minimizar la pantalla de reproducción
// si se estaba viendo el video. Tocarlo vuelve a la pantalla completa; la X lo cierra (el audio sigue).
function MiniVideo() {
  const { currentTrack: track } = usePlayer();
  const { getAudioElement } = usePlayback();
  const { settings } = useSettings();
  const { isNowPlayingOpen, openNowPlaying, isWatchingVideo, setWatchingVideo } = useUi();
  const video = useVideoFor(track);

  if (!track || !video || isNowPlayingOpen || !isWatchingVideo || !settings.musicVideos) return null;

  return (
    <div className="mini-video" role="region" aria-label="Mini reproductor de video">
      <VideoSurface
        key={video.fileName}
        video={video}
        poster={track.coverUrl}
        getAudio={getAudioElement}
        adjust={readVideoAdjust(video.fileName)}
      />
      <button type="button" className="mini-video-hit" onClick={openNowPlaying} aria-label="Abrir pantalla de reproducción" />
      <div className="mini-video-actions">
        <AtomoIconButton icono="open-full" etiqueta="Abrir pantalla de reproducción" tamano={20} onClick={openNowPlaying} />
        <AtomoIconButton icono="close" etiqueta="Cerrar mini video" tamano={20} onClick={() => setWatchingVideo(false)} />
      </div>
    </div>
  );
}

export default MiniVideo;

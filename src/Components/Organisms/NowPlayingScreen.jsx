import { useEffect, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import LyricsView from './LyricsView.jsx';
import QueueView from './QueueView.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useUi } from '../../hooks/useUi.js';
import { getSongCoverUrl } from '../../utils/mappers.js';
import '../Organisms/NowPlayingScreen.css';

// Pantalla de reproducción: portada grande y datos a la izquierda, letra (o cola) a la derecha.
// Ocupa toda el área de contenido pero deja visible la barra de reproducción de abajo.
function NowPlayingScreen() {
  const { currentTrack: track } = usePlayer();
  const { currentTime, seekTo } = usePlayback();
  const { isNowPlayingOpen, closeNowPlaying, openSettings } = useUi();
  const [sideView, setSideView] = useState('lyrics'); // 'lyrics' | 'queue'

  // Escape cierra la pantalla
  useEffect(() => {
    if (!isNowPlayingOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeNowPlaying();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isNowPlayingOpen, closeNowPlaying]);

  if (!isNowPlayingOpen || !track) return null;

  const chips = [
    track.year,
    track.suffix?.toUpperCase(),
    track.genre,
    track.bitRate ? `${track.bitRate} kbps` : null,
  ].filter(Boolean);

  return (
    <section className="now-playing" aria-label="Reproduciendo ahora">
      {/* Fondo: la misma portada, muy desenfocada */}
      <img className="now-playing-backdrop" src={track.coverUrl} alt="" />
      <div className="now-playing-shade" />

      <div className="now-playing-top">
        <AtomoIconButton icono="chevron-down" etiqueta="Cerrar pantalla de reproducción" onClick={closeNowPlaying} />
        <AtomoIconButton icono="settings" etiqueta="Configuración" onClick={openSettings} />
      </div>

      <div className="now-playing-body">
        <div className="now-playing-main">
          <img className="now-playing-cover" src={getSongCoverUrl(track, 800)} alt={`Portada de ${track.album ?? track.title}`} />

          <div className="now-playing-info">
            <h2 className="now-playing-title">{track.title}</h2>
            {track.artistId ? (
              <AtomoTexto>
                <AtomoEnlace texto={track.artist} to={`/artist/${track.artistId}`} onClick={closeNowPlaying} />
              </AtomoTexto>
            ) : (
              <AtomoTexto texto={track.artist} />
            )}
            {track.albumId ? (
              <AtomoTexto>
                <AtomoEnlace texto={track.album} to={`/album/${track.albumId}`} onClick={closeNowPlaying} />
              </AtomoTexto>
            ) : (
              <AtomoTexto texto={track.album} />
            )}
          </div>

          {chips.length > 0 && (
            <ul className="now-playing-chips">
              {chips.map((chip) => (
                <li key={chip} className="now-playing-chip">
                  {chip}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="now-playing-side">
          {sideView === 'lyrics' ? (
            <LyricsView trackId={track.id} currentTime={currentTime} onSeek={seekTo} variant="screen" />
          ) : (
            <QueueView />
          )}
        </div>
      </div>

      <div className="now-playing-views">
        <AtomoIconButton
          icono="queue"
          etiqueta="Ver la cola"
          activo={sideView === 'queue'}
          onClick={() => setSideView('queue')}
        />
        <AtomoIconButton
          icono="lyrics"
          etiqueta="Ver la letra"
          activo={sideView === 'lyrics'}
          onClick={() => setSideView('lyrics')}
        />
      </div>
    </section>
  );
}

export default NowPlayingScreen;

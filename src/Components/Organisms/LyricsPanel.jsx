import { useEffect, useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { getLyrics } from '../../services/musicService';
import '../Organisms/SidePanel.css';

// Si la letra es sincronizada: resalta la línea actual, hace scroll automático
// y al hacer clic en una línea la pista salta a ese momento (onSeek recibe segundos).
function LyricsPanel({ trackId, title, artist, currentTime, onSeek }) {
  const { data: lyrics, isLoading } = useRemoteData(getLyrics, trackId);
  const activeLineRef = useRef(null);

  const currentMs = currentTime * 1000;
  const activeIndex = lyrics?.isSynced
    ? lyrics.lines.findLastIndex((line) => line.startMs <= currentMs)
    : -1;

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [activeIndex]);

  return (
    <aside className="side-panel" aria-label="Letra">
      <AtomoTexto texto={title} tipo="cancion" />
      <AtomoTexto texto={artist} />

      {isLoading && <AtomoTexto texto="Buscando letra..." />}
      {!isLoading && !lyrics && <AtomoTexto texto="No hay letra disponible para esta canción." />}

      {lyrics && (
        <ul className={`panel-list lyrics-list${lyrics.isSynced ? '' : ' plain'}`}>
          {lyrics.lines.map((line, index) => (
            <li key={index} ref={index === activeIndex ? activeLineRef : null}>
              {lyrics.isSynced ? (
                <button
                  type="button"
                  className={`lyrics-line${index === activeIndex ? ' activa' : ''}`}
                  onClick={() => onSeek(line.startMs / 1000)}
                >
                  {line.text || '♪'}
                </button>
              ) : (
                <span className="lyrics-line">{line.text}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default LyricsPanel;

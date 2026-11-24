import { useEffect, useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { getLyrics } from '../../services/musicService';
import { scrollElementInContainer } from '../../utils/scrollToElement.js';
import '../Organisms/LyricsView.css';

// Letra de la canción. Si es sincronizada: resalta la línea actual, la mantiene centrada
// y al hacer clic en una línea la pista salta a ese momento (onSeek recibe segundos).
// variant: 'panel' (panel lateral) | 'screen' (pantalla de reproducción: letra grande y centrada)
function LyricsView({ trackId, currentTime, onSeek, variant = 'panel' }) {
  const { data: lyrics, isLoading } = useRemoteData(getLyrics, trackId);
  const scrollRef = useRef(null);
  const activeLineRef = useRef(null);

  const currentMs = currentTime * 1000;
  const activeIndex = lyrics?.isSynced
    ? lyrics.lines.findLastIndex((line) => line.startMs <= currentMs)
    : -1;

  useEffect(() => {
    scrollElementInContainer(scrollRef.current, activeLineRef.current);
  }, [activeIndex]);

  if (isLoading) return <AtomoTexto texto="Buscando letra..." />;
  if (!lyrics) return <AtomoTexto texto="No hay letra disponible para esta canción." />;

  // Las líneas lejanas de la actual se ven más tenues
  const lineOpacity = (index) => {
    if (!lyrics.isSynced || variant !== 'screen') return undefined;
    const distance = Math.abs(index - Math.max(activeIndex, 0));
    return Math.max(0.18, 1 - distance * 0.22);
  };

  return (
    <div className={`lyrics-view ${variant}`} ref={scrollRef}>
      <ul className={`lyrics-list${lyrics.isSynced ? '' : ' plain'}`}>
        {lyrics.lines.map((line, index) => (
          <li key={index} ref={index === activeIndex ? activeLineRef : null}>
            {lyrics.isSynced ? (
              <button
                type="button"
                className={`lyrics-line${index === activeIndex ? ' activa' : ''}`}
                style={{ '--line-opacity': lineOpacity(index) }}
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
    </div>
  );
}

export default LyricsView;

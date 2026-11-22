import { useEffect, useRef } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { getLyrics } from '../../services/musicService';
import '../Organisms/SidePanel.css';

function LyricsPanel({ trackId, title, artist, currentTime }) {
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
    <aside className="side-panel">
      <AtomoTexto texto={title} tipo="cancion" />
      <AtomoTexto texto={artist} />

      {isLoading && <AtomoTexto texto="Buscando letra..." />}
      {!isLoading && !lyrics && <AtomoTexto texto="No hay letra disponible para esta canción." />}

      {lyrics && (
        <ul className={`panel-list lyrics-list${lyrics.isSynced ? '' : ' plain'}`}>
          {lyrics.lines.map((line, index) => (
            <li
              key={index}
              ref={index === activeIndex ? activeLineRef : null}
              className={`lyrics-line${index === activeIndex ? ' activa' : ''}`}
            >
              {line.text || '♪'}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default LyricsPanel;
import { useEffect, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoEnlace from '../Atoms/generalLink.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import LyricsView from './LyricsView.jsx';
import QueueView from './QueueView.jsx';
import SuggestedQueueView from './SuggestedQueueView.jsx';
import PlaybackControlsView from './PlaybackControlsView.jsx';
import TrackDetailsView from './TrackDetailsView.jsx';
import AudioVisualizerView from './AudioVisualizerView.jsx';
import NowPlayingSettings from './NowPlayingSettings.jsx';
import MusicVideoCover from './MusicVideoCover.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { loadVideoIndex } from '../../services/musicVideoService.js';
import { findVideo } from '../../utils/musicVideoMatching.js';
import { usePlayer } from '../../hooks/usePlayer.js';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useUi } from '../../hooks/useUi.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useCoverColor } from '../../hooks/useCoverColor.js';
import {
  ACCENT_OPTIONS,
  COVER_SIZE_OPTIONS,
  LYRICS_FONT_OPTIONS,
  LYRICS_SIZE_OPTIONS,
} from '../../config/nowPlayingOptions.js';
import { getSongCoverUrl } from '../../utils/mappers.js';
import '../Organisms/NowPlayingScreen.css';

// Vistas del lado derecho, en el orden de los iconos de abajo
const SIDE_VIEWS = [
  { id: 'queue', icon: 'queue', label: 'Ver la cola' },
  { id: 'suggested', icon: 'sparkle', label: 'Ver la cola sugerida' },
  { id: 'lyrics', icon: 'lyrics', label: 'Ver la letra' },
  { id: 'playback', icon: 'tune', label: 'Controles de reproducción' },
  { id: 'details', icon: 'info', label: 'Datos completos de la pista' },
  { id: 'visualizer', icon: 'equalizer', label: 'Visualizador de audio' },
];

const findOption = (options, value) => options.find((option) => option.value === value) ?? options[0];

// Pantalla de reproducción: portada grande y datos a la izquierda; a la derecha letra, cola,
// cola sugerida, controles, datos de la pista o visualizador. El engranaje abre sus ajustes.
// Ocupa toda el área de contenido pero deja visible la barra de reproducción de abajo.
function NowPlayingScreen() {
  const { currentTrack: track } = usePlayer();
  const { currentTime, seekTo, getAudioElement } = usePlayback();
  const { isNowPlayingOpen, closeNowPlaying } = useUi();
  const { settings, updateSetting } = useSettings();
  const { data: videoIndex } = useRemoteData(loadVideoIndex, null);
  const [failedVideo, setFailedVideo] = useState(null);
  const [sideView, setSideView] = useState('lyrics');
  const [isSettingsView, setIsSettingsView] = useState(false);

  // ¿Hay un video musical para esta pista? (se empareja por el nombre del archivo)
  const matchedVideo = videoIndex ? findVideo(videoIndex, track, settings.videoMatching) : null;
  const showVideo = Boolean(matchedVideo) && settings.musicVideos && failedVideo !== matchedVideo?.name;

  const options = settings.nowPlaying;
  const accentOption = findOption(ACCENT_OPTIONS, options.accent);
  const coverColor = useCoverColor(track?.coverUrl, accentOption.value === 'cover');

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

  const accentColor = accentOption.color ?? coverColor ?? '#ffffff';
  const screenStyle = {
    '--np-accent': accentColor,
    '--np-lyrics-font': findOption(LYRICS_FONT_OPTIONS, options.lyricsFont).stack,
    '--np-lyrics-scale': findOption(LYRICS_SIZE_OPTIONS, options.lyricsSize).scale,
    '--np-lyrics-align': options.lyricsAlign,
    '--np-cover-size': findOption(COVER_SIZE_OPTIONS, options.coverSize).size,
  };

  const { elements } = options;
  const chips = [
    elements.year && track.year,
    elements.format && track.suffix?.toUpperCase(),
    elements.genre && track.genre,
    elements.bitrate && track.bitRate ? `${track.bitRate} kbps` : null,
    elements.plays && track.playCount != null ? `${track.playCount} reproducciones` : null,
  ].filter(Boolean);
  const hasInfo = elements.title || elements.artist || elements.album;

  const selectView = (viewId) => {
    setSideView(viewId);
    setIsSettingsView(false);
  };

  const renderSideView = () => {
    switch (sideView) {
      case 'queue':
        return <QueueView />;
      case 'suggested':
        return <SuggestedQueueView track={track} />;
      case 'playback':
        return <PlaybackControlsView />;
      case 'details':
        return <TrackDetailsView track={track} />;
      case 'visualizer':
        return <AudioVisualizerView color={accentColor} />;
      default:
        return <LyricsView trackId={track.id} currentTime={currentTime} onSeek={seekTo} variant="screen" />;
    }
  };

  return (
    <section
      className={`now-playing background-${options.background}`}
      style={screenStyle}
      aria-label="Reproduciendo ahora"
    >
      {/* Fondo: la misma portada, muy desenfocada */}
      {options.background === 'cover' && <img className="now-playing-backdrop" src={track.coverUrl} alt="" />}
      <div className="now-playing-shade" />

      <div className="now-playing-top">
        <AtomoIconButton icono="chevron-down" etiqueta="Cerrar pantalla de reproducción" onClick={closeNowPlaying} />
        <AtomoIconButton
          icono="settings"
          etiqueta="Ajustes de la pantalla de reproducción"
          activo={isSettingsView}
          onClick={() => setIsSettingsView((isOpen) => !isOpen)}
        />
      </div>

      {isSettingsView ? (
        <div className="now-playing-settings">
          <NowPlayingSettings accentColor={accentColor} />
        </div>
      ) : (
        <div className="now-playing-body">
          <div className="now-playing-main">
            {showVideo ? (
              <MusicVideoCover
                key={matchedVideo.name}
                video={matchedVideo}
                poster={getSongCoverUrl(track, 800)}
                getAudio={getAudioElement}
                onAudioOnly={() => updateSetting('musicVideos', false)}
                onFailed={() => setFailedVideo(matchedVideo.name)}
              />
            ) : (
              <img
                className="now-playing-cover"
                src={getSongCoverUrl(track, 800)}
                alt={`Portada de ${track.album ?? track.title}`}
              />
            )}
            {matchedVideo && !settings.musicVideos && (
              <AtomoBoton texto="Ver video musical" onClick={() => updateSetting('musicVideos', true)} />
            )}

            {hasInfo && (
              <div className="now-playing-info">
                {elements.title && <h2 className="now-playing-title">{track.title}</h2>}
                {elements.artist &&
                  (track.artistId ? (
                    <AtomoTexto>
                      <AtomoEnlace texto={track.artist} to={`/artist/${track.artistId}`} onClick={closeNowPlaying} />
                    </AtomoTexto>
                  ) : (
                    <AtomoTexto texto={track.artist} />
                  ))}
                {elements.album &&
                  (track.albumId ? (
                    <AtomoTexto>
                      <AtomoEnlace texto={track.album} to={`/album/${track.albumId}`} onClick={closeNowPlaying} />
                    </AtomoTexto>
                  ) : (
                    <AtomoTexto texto={track.album} />
                  ))}
              </div>
            )}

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

          <div className={`now-playing-side view-${sideView}`}>{renderSideView()}</div>
        </div>
      )}

      <div className="now-playing-views">
        {SIDE_VIEWS.map((view) => (
          <AtomoIconButton
            key={view.id}
            icono={view.icon}
            etiqueta={view.label}
            activo={!isSettingsView && sideView === view.id}
            onClick={() => selectView(view.id)}
          />
        ))}
      </div>
    </section>
  );
}

export default NowPlayingScreen;

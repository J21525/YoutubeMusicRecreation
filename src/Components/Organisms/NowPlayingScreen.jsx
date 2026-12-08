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
import MusicVideoPlayer from './MusicVideoPlayer.jsx';
import { useVideoFor } from '../../hooks/useVideoLibrary.js';
import { findShortcutAction, isTypingTarget, shortcutOf } from '../../config/shortcuts.js';
import { VIDEO_SIZE_OPTIONS } from '../../config/musicVideos.js';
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

// Solo aparece cuando la canción tiene video musical
const VIDEO_VIEW = { id: 'video', icon: 'video', label: 'Ver el video en este espacio' };

const findOption = (options, value) => options.find((option) => option.value === value) ?? options[0];

// Pantalla de reproducción: portada grande y datos a la izquierda; a la derecha letra, cola,
// cola sugerida, controles, datos de la pista o visualizador. El engranaje abre sus ajustes.
// Ocupa toda el área de contenido pero deja visible la barra de reproducción de abajo.
function NowPlayingScreen() {
  const { currentTrack: track } = usePlayer();
  const { currentTime, seekTo } = usePlayback();
  const { isNowPlayingOpen, closeNowPlaying, setWatchingVideo } = useUi();
  const { settings, updateSetting } = useSettings();
  const [sideView, setSideView] = useState('lyrics');
  const [isSettingsView, setIsSettingsView] = useState(false);

  // ¿Hay un video musical para esta pista? (se empareja por carpeta y nombre de archivo)
  const matchedVideo = useVideoFor(track);
  const videoOn = Boolean(matchedVideo) && settings.musicVideos;
  // Vista "Video" (icono junto a letra y cola): el video ocupa AMBAS columnas, solo. Si no, va en la columna izquierda.
  const videoOnly = videoOn && sideView === 'video';
  const videoInMain = videoOn && !videoOnly;
  const activeSideView = sideView === 'video' ? 'lyrics' : sideView; // vista del lado derecho cuando hay dos columnas

  // Si se está viendo el video, al minimizar la pantalla aparece el mini reproductor (abajo a la derecha)
  useEffect(() => {
    if (isNowPlayingOpen) setWatchingVideo(videoOn);
  }, [isNowPlayingOpen, videoOn, setWatchingVideo]);

  const options = settings.nowPlaying;
  const accentOption = findOption(ACCENT_OPTIONS, options.accent);
  const coverColor = useCoverColor(track?.coverUrl, accentOption.value === 'cover');

  // Escape cierra la pantalla; L y Q cambian la vista lateral
  useEffect(() => {
    if (!isNowPlayingOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeNowPlaying();
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      // Atajos de las vistas laterales (el resto de atajos los atiende useShortcuts)
      const action = findShortcutAction(event);
      if (action === 'lyrics' || action === 'queue') {
        setSideView(action);
        setIsSettingsView(false);
      }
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
    '--video-scale': findOption(VIDEO_SIZE_OPTIONS, settings.videoSize).scale,
  };

  const { elements } = options;
  const chips = [
    elements.year && track.year,
    elements.format && track.suffix?.toUpperCase(),
    elements.genre && track.genre,
    elements.bitrate && track.bitRate ? `${track.bitRate} kbps` : null,
    elements.plays && track.playCount != null ? `${track.playCount} reproducciones` : null,
  ].filter(Boolean);
  // "Mostrar datos con video": se pueden ocultar título y datos cuando el video está en la columna izquierda
  const infoHidden = videoInMain && !settings.videoShowInfo;
  const hasInfo = !infoHidden && (elements.title || elements.artist || elements.album);

  const selectView = (viewId) => {
    if (viewId === 'video') updateSetting('musicVideos', true);
    setSideView(viewId);
    setIsSettingsView(false);
  };

  // Dos iconos: "solo audio" y "ver video" (arriba de la columna izquierda, o centrados en la vista de video)
  const modeSwitch = matchedVideo ? (
    <div className="now-playing-mode" role="group" aria-label="Modo de reproducción">
      <AtomoIconButton
        icono="headphones"
        etiqueta="Solo audio"
        atajo={shortcutOf('video')}
        activo={!videoOn}
        onClick={() => {
          updateSetting('musicVideos', false);
          if (sideView === 'video') setSideView('lyrics');
        }}
      />
      <AtomoIconButton icono="video" etiqueta="Ver video musical" atajo={shortcutOf('video')} activo={videoOn} onClick={() => updateSetting('musicVideos', true)} />
    </div>
  ) : null;

  const videoCaption =
    settings.videoShowInfo && elements.title ? (
      <div className="now-playing-video-caption">
        <strong>{track.title}</strong>
        <span>{[elements.artist && track.artist, elements.album && track.album].filter(Boolean).join(' · ')}</span>
      </div>
    ) : null;

  const renderSideView = () => {
    switch (activeSideView) {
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
        <AtomoIconButton icono="chevron-down" etiqueta="Cerrar pantalla de reproducción" atajo={shortcutOf('close')} onClick={closeNowPlaying} />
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
      ) : videoOnly ? (
        <div className="now-playing-body now-playing-body-video">
          {modeSwitch}
          <MusicVideoPlayer
            key={matchedVideo.fileName}
            className="is-full"
            variant="full"
            video={matchedVideo}
            poster={track.coverUrl}
          />
          {videoCaption}
        </div>
      ) : (
        <div className="now-playing-body">
          <div className="now-playing-main">
            {modeSwitch}

            {videoInMain ? (
              <MusicVideoPlayer
                key={matchedVideo.fileName}
                variant="inline"
                video={matchedVideo}
                poster={getSongCoverUrl(track, 800)}
              />
            ) : (
              <img
                className="now-playing-cover"
                src={getSongCoverUrl(track, 800)}
                alt={`Portada de ${track.album ?? track.title}`}
              />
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

            {!infoHidden && chips.length > 0 && (
              <ul className="now-playing-chips">
                {chips.map((chip) => (
                  <li key={chip} className="now-playing-chip">
                    {chip}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`now-playing-side view-${activeSideView}`}>{renderSideView()}</div>
        </div>
      )}

      <div className="now-playing-views">
        {(matchedVideo ? [VIDEO_VIEW, ...SIDE_VIEWS] : SIDE_VIEWS).map((view) => (
          <AtomoIconButton
            key={view.id}
            icono={view.icon}
            etiqueta={view.label}
            atajo={shortcutOf(view.id === 'lyrics' ? 'lyrics' : view.id === 'queue' ? 'queue' : view.id === 'video' ? 'video' : '')}
            activo={!isSettingsView && (view.id === 'video' ? videoOnly : activeSideView === view.id)}
            onClick={() => selectView(view.id)}
          />
        ))}
      </div>
    </section>
  );
}

export default NowPlayingScreen;

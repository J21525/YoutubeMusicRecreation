import { useEffect, useRef, useState } from 'react';
import { PlaybackContext } from './PlaybackContext.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { useSettings } from '../hooks/useSettings.js';
import { getRandomSongs, scrobbleSong } from '../services/musicService';
import { getStreamUrl } from '../services/navidromeClient';
import { mapSongToTrack } from '../utils/mappers.js';

// Motor de audio. Vive aquí (y no dentro de la barra del reproductor) para que la barra,
// la pantalla de reproducción y los paneles compartan el mismo <audio>, tiempo y volumen.
// Con transcodificación el navegador puede reportar Infinity (o NaN) como duración.
// Solo aceptamos valores finitos; si no, se usa la duración conocida de la pista.
const toFiniteDuration = (value) => (Number.isFinite(value) && value > 0 ? value : 0);

function PlaybackProvider({ children }) {
  const {
    currentTrack: track,
    queue,
    currentIndex,
    repeatMode,
    playNext,
    playPrevious,
    appendAndAdvance,
  } = usePlayer();
  const { settings } = useSettings();

  const audioRef = useRef(null);
  const scrobbledTrackIdRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // El volumen se aplica directamente al elemento <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted, track]);

  const seekTo = (seconds) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  const stop = () => {
    audioRef.current?.pause();
    seekTo(0);
  };

  // Si ya pasaron más de 3 segundos, "anterior" reinicia la canción (como en otros reproductores)
  const previous = () => {
    if (audioRef.current && audioRef.current.currentTime > 3) seekTo(0);
    else playPrevious();
  };

  const changeVolume = (value) => {
    setVolume(value);
    if (value > 0) setIsMuted(false);
  };

  const toggleMute = () => setIsMuted((muted) => !muted);

  const handleEnded = () => {
    const shouldRestart = repeatMode === 'one' || (repeatMode === 'all' && queue.length === 1);
    if (shouldRestart) {
      seekTo(0);
      audioRef.current?.play().catch(() => {});
      return;
    }

    const isLastTrack = currentIndex >= queue.length - 1;
    if (isLastTrack && repeatMode === 'off' && settings.autoQueue) {
      // Cola automática: al terminar, sigue con canciones al azar de la biblioteca
      getRandomSongs(20)
        .then((songs) => appendAndAdvance(songs.map(mapSongToTrack)))
        .catch((error) => console.error('Could not extend queue', error));
      return;
    }
    playNext();
  };

  // Datos de la pista leídos de forma segura: antes de reproducir nada, `track` es null.
  // (Leer `track.id` directamente dentro de un manejador rompe la app con el React Compiler,
  // porque evalúa esas propiedades al renderizar, incluso cuando aún no hay canción.)
  const trackId = track?.id;
  const trackDuration = track?.duration ?? 0;

  const handleTimeUpdate = (event) => {
    const audio = event.currentTarget;
    setCurrentTime(audio.currentTime);
    if (!trackId) return;

    // Cuenta como reproducción al llegar a la mitad (máximo 4 minutos)
    const threshold = Math.min((toFiniteDuration(audio.duration) || trackDuration) / 2, 240);
    const alreadyCounted = scrobbledTrackIdRef.current === trackId;
    if (!alreadyCounted && threshold > 0 && audio.currentTime >= threshold) {
      scrobbledTrackIdRef.current = trackId;
      scrobbleSong(trackId);
    }
  };

  // Controles del sistema (teclas multimedia, pantalla de bloqueo)
  const trackTitle = track?.title;
  const trackArtist = track?.artist;
  const trackAlbum = track?.album;
  const trackCover = track?.coverUrl;
  useEffect(() => {
    if (!('mediaSession' in navigator) || !trackId) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: trackTitle ?? '',
      artist: trackArtist ?? '',
      album: trackAlbum ?? '',
      artwork: trackCover ? [{ src: trackCover, sizes: '300x300' }] : [],
    });
  }, [trackId, trackTitle, trackArtist, trackAlbum, trackCover]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return undefined;
    const audioPlay = () => audioRef.current?.play().catch(() => {});
    const audioPause = () => audioRef.current?.pause();
    navigator.mediaSession.setActionHandler('play', audioPlay);
    navigator.mediaSession.setActionHandler('pause', audioPause);
    navigator.mediaSession.setActionHandler('previoustrack', previous);
    navigator.mediaSession.setActionHandler('nexttrack', playNext);
    return () => {
      ['play', 'pause', 'previoustrack', 'nexttrack'].forEach((action) =>
        navigator.mediaSession.setActionHandler(action, null),
      );
    };
  });

  const value = {
    isPlaying,
    currentTime,
    duration: duration || trackDuration,
    volume,
    isMuted,
    seekTo,
    togglePlay,
    stop,
    previous,
    changeVolume,
    toggleMute,
  };

  return (
    <PlaybackContext.Provider value={value}>
      {track && (
        <audio
          ref={audioRef}
          src={getStreamUrl(trackId)}
          autoPlay
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEmptied={() => {
            setCurrentTime(0);
            setDuration(0);
          }}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(event) => setDuration(toFiniteDuration(event.currentTarget.duration))}
          onDurationChange={(event) => setDuration(toFiniteDuration(event.currentTarget.duration))}
          onEnded={handleEnded}
          onError={(event) => {
            const audioElement = event.currentTarget;
            console.log('[audio] error', audioElement.error?.code, audioElement.error?.message);
          }}
        />
      )}
      {children}
    </PlaybackContext.Provider>
  );
}

export default PlaybackProvider;

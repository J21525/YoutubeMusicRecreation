import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlaybackContext } from './PlaybackContext.js';
import { usePlayer } from '../hooks/usePlayer.js';
import { useSettings } from '../hooks/useSettings.js';
import { getRandomSongs, scrobbleSong } from '../services/musicService';
import { getStreamUrl } from '../services/navidromeClient';
import { mapSongToTrack } from '../utils/mappers.js';
import { getTranscodeRule } from '../config/transcodingOptions.js';
import { recordPlay } from '../utils/listeningHistory.js';
import { DEFAULT_AUDIO_PREFS, EQ_PRESETS } from '../config/audioOptions.js';
import { readAudioPrefs, saveAudioPrefs } from '../utils/audioPrefs.js';
import {
  getAudioGraph,
  peekAudioGraph,
  resumeAudioGraph,
  setEqualizerGains,
} from '../utils/audioGraph.js';

// Motor de audio. Vive aquí (y no dentro de la barra del reproductor) para que la barra,
// la pantalla de reproducción y los paneles compartan el mismo <audio>, tiempo y volumen.
// Con transcodificación el navegador puede reportar Infinity (o NaN) como duración.
// Solo aceptamos valores finitos; si no, se usa la duración conocida de la pista.
const toFiniteDuration = (value) => (Number.isFinite(value) && value > 0 ? value : 0);

// Tramos de la canción que el navegador ya descargó, en segundos: [{ start, end }, ...]
const readBufferedRanges = (audio) => {
  const ranges = [];
  for (let index = 0; index < audio.buffered.length; index += 1) {
    ranges.push({ start: audio.buffered.start(index), end: audio.buffered.end(index) });
  }
  return ranges;
};

const areRangesEqual = (first, second) =>
  first.length === second.length &&
  first.every((range, index) => Math.abs(range.end - second[index].end) < 0.25 && Math.abs(range.start - second[index].start) < 0.25);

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
  // Carga por partes: qué tramos ya están descargados y si se está esperando datos
  const [bufferedRanges, setBufferedRanges] = useState([]);
  const [isBuffering, setIsBuffering] = useState(false);

  // Velocidad y ecualizador (se recuerdan entre sesiones)
  const [audioPrefs, setAudioPrefs] = useState(readAudioPrefs);
  // Temporizador de apagado: a una hora concreta, o al terminar la canción actual
  const [sleepEndsAt, setSleepEndsAt] = useState(null);
  const [sleepRemainingMs, setSleepRemainingMs] = useState(0);
  const [sleepAtTrackEnd, setSleepAtTrackEnd] = useState(false);

  // El volumen se aplica directamente al elemento <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted, track]);

  useEffect(() => {
    saveAudioPrefs(audioPrefs);
  }, [audioPrefs]);

  // Velocidad: se fija también como velocidad por defecto, porque el navegador la reinicia
  // al cambiar de canción (nuevo src).
  const trackKey = track?.id;
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.defaultPlaybackRate = audioPrefs.playbackRate;
    audio.playbackRate = audioPrefs.playbackRate;
    audio.preservesPitch = true;
  }, [audioPrefs.playbackRate, trackKey]);

  // Ecualizador: si la cadena de audio ya existe, aplica las ganancias (o las anula si está apagado)
  useEffect(() => {
    const graph = peekAudioGraph(audioRef.current);
    if (graph) setEqualizerGains(graph, audioPrefs.eqEnabled ? audioPrefs.eqGains : DEFAULT_AUDIO_PREFS.eqGains);
  }, [audioPrefs.eqEnabled, audioPrefs.eqGains, trackKey]);

  // Temporizador de apagado por tiempo: pausa al llegar la hora y va actualizando el tiempo restante
  useEffect(() => {
    if (!sleepEndsAt) return undefined;
    const stopTimeout = setTimeout(() => {
      audioRef.current?.pause();
      setSleepEndsAt(null);
      setSleepRemainingMs(0);
    }, Math.max(0, sleepEndsAt - Date.now()));
    const tick = setInterval(() => setSleepRemainingMs(Math.max(0, sleepEndsAt - Date.now())), 1000);
    return () => {
      clearTimeout(stopTimeout);
      clearInterval(tick);
    };
  }, [sleepEndsAt]);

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

  // Crea (si hace falta) la cadena de audio del ecualizador y el visualizador.
  // Se llama desde un clic del usuario, que es lo que permite activar el contexto de audio.
  const ensureAudioGraph = () => {
    const graph = getAudioGraph(audioRef.current);
    if (!graph) return null;
    resumeAudioGraph(graph);
    setEqualizerGains(graph, audioPrefs.eqEnabled ? audioPrefs.eqGains : DEFAULT_AUDIO_PREFS.eqGains);
    return graph;
  };

  const getAnalyser = () => ensureAudioGraph()?.analyser ?? null;

  const setPlaybackRate = (rate) => setAudioPrefs((current) => ({ ...current, playbackRate: rate }));

  const setEqEnabled = (enabled) => {
    if (enabled) ensureAudioGraph();
    setAudioPrefs((current) => ({ ...current, eqEnabled: enabled }));
  };

  // Mover una banda a mano enciende el ecualizador y marca el preajuste como "personalizado"
  const setEqGain = (bandIndex, gain) => {
    ensureAudioGraph();
    setAudioPrefs((current) => ({
      ...current,
      eqEnabled: true,
      eqPreset: 'custom',
      eqGains: current.eqGains.map((value, index) => (index === bandIndex ? gain : value)),
    }));
  };

  const applyEqPreset = (presetValue) => {
    const preset = EQ_PRESETS.find((option) => option.value === presetValue);
    if (!preset) return;
    ensureAudioGraph();
    setAudioPrefs((current) => ({
      ...current,
      eqEnabled: preset.value !== 'flat' || current.eqEnabled,
      eqPreset: preset.value,
      eqGains: preset.gains,
    }));
  };

  const startSleepTimer = (minutes) => {
    setSleepAtTrackEnd(false);
    setSleepRemainingMs(minutes * 60_000);
    setSleepEndsAt(Date.now() + minutes * 60_000);
  };

  const sleepAtEndOfTrack = () => {
    setSleepEndsAt(null);
    setSleepRemainingMs(0);
    setSleepAtTrackEnd(true);
  };

  const cancelSleepTimer = () => {
    setSleepEndsAt(null);
    setSleepRemainingMs(0);
    setSleepAtTrackEnd(false);
  };

  const handleEnded = () => {
    // "Al terminar la canción": no seguimos con la siguiente
    if (sleepAtTrackEnd) {
      setSleepAtTrackEnd(false);
      return;
    }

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
  const trackSuffix = track?.suffix;

  // Función estable para que otros componentes (video sincronizado) lean el reloj del audio sin reiniciarse
  const getAudioElement = useCallback(() => audioRef.current, []);

  // La URL se calcula UNA vez por pista: cambiar la transcodificación en la configuración afecta a la
  // siguiente canción, sin cortar la que está sonando.
  const transcodingRef = useRef(settings.transcoding);
  useEffect(() => {
    transcodingRef.current = settings.transcoding;
  }, [settings.transcoding]);
  const streamUrl = useMemo(
    () => (trackId ? getStreamUrl(trackId, getTranscodeRule(transcodingRef.current, trackSuffix)) : ''),
    [trackId, trackSuffix],
  );

  // Solo se actualiza el estado si el rango cambió de verdad: evita repintar la app sin necesidad
  const syncBuffered = (audio) => {
    const next = readBufferedRanges(audio);
    setBufferedRanges((current) => (areRangesEqual(current, next) ? current : next));
  };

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
      recordPlay(track); // el historial local alimenta el Wrapped por fechas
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
    bufferedRanges,
    isBuffering,
    getAudioElement,
    volume,
    isMuted,
    seekTo,
    togglePlay,
    stop,
    previous,
    changeVolume,
    toggleMute,
    playbackRate: audioPrefs.playbackRate,
    setPlaybackRate,
    eqEnabled: audioPrefs.eqEnabled,
    eqPreset: audioPrefs.eqPreset,
    eqGains: audioPrefs.eqGains,
    setEqEnabled,
    setEqGain,
    applyEqPreset,
    getAnalyser,
    isSleepTimerActive: sleepEndsAt !== null || sleepAtTrackEnd,
    sleepAtTrackEnd,
    sleepRemainingMs,
    startSleepTimer,
    sleepAtEndOfTrack,
    cancelSleepTimer,
  };

  return (
    <PlaybackContext.Provider value={value}>
      {track && (
        <audio
          ref={audioRef}
          src={streamUrl}
          autoPlay
          // "auto": el navegador pide el archivo por rangos (Range) y sigue descargando por delante
          // de la reproducción, sin esperar a tenerlo completo.
          preload="auto"
          onPlay={() => {
            setIsPlaying(true);
            // Si el ecualizador está activo desde una sesión anterior, se reconstruye la cadena
            if (audioPrefs.eqEnabled) ensureAudioGraph();
            else resumeAudioGraph(peekAudioGraph(audioRef.current));
          }}
          onPause={() => setIsPlaying(false)}
          onEmptied={() => {
            setCurrentTime(0);
            setDuration(0);
            setBufferedRanges([]);
            setIsBuffering(false);
          }}
          onProgress={(event) => syncBuffered(event.currentTarget)}
          onLoadStart={() => setIsBuffering(true)}
          onWaiting={() => setIsBuffering(true)}
          onStalled={(event) => {
            if (!event.currentTarget.paused) setIsBuffering(true);
          }}
          onCanPlay={(event) => {
            setIsBuffering(false);
            syncBuffered(event.currentTarget);
          }}
          onPlaying={() => setIsBuffering(false)}
          onSeeked={(event) => syncBuffered(event.currentTarget)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(event) => {
            setDuration(toFiniteDuration(event.currentTarget.duration));
            syncBuffered(event.currentTarget);
          }}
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

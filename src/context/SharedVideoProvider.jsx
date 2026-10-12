import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SharedVideoContext } from './SharedVideoContext.js';
import { usePlayback } from '../hooks/usePlayback.js';
import { useSettings } from '../hooks/useSettings.js';
import { useVideoSync } from '../hooks/useVideoSync.js';
import { getImageUrl } from '../services/appDb.js';
import { readVideoAdjust, saveVideoAdjust } from '../services/musicVideoService.js';
import { getVideoTiming } from '../services/videoSyncStore.js';
import { isSlowConnection } from '../utils/connection.js';

const STALLS_BEFORE_SUSPEND = 3;
const STALL_WINDOW_MS = 30_000;
const DEFAULT_STATE = { errorCode: null, suspended: false, userAllowed: false };

const createVideoElement = () => {
  const element = document.createElement('video');
  element.muted = true;
  element.playsInline = true;
  element.preload = 'auto';
  element.disablePictureInPicture = true;
  element.disableRemotePlayback = true;
  element.className = 'shared-video';
  element.setAttribute('aria-label', 'Video musical (sin audio)');
  return element;
};

// Qué archivo se descarga: con versión ligera ("Título.lite.mp4"), la ligera se usa en el mini reproductor y en la columna
// izquierda; el original solo en la vista de video grande. "ahorro" usa la ligera siempre; "original" nunca.
const pickUrl = (video, variant, quality) => {
  if (!video.liteUrl || quality === 'original') return video.url;
  if (quality === 'saver') return video.liteUrl;
  return variant === 'full' ? video.url : video.liteUrl;
};

// UN SOLO <video> para toda la app. Las "ranuras" (VideoSlot) de la pantalla grande, la vista de video y el mini
// reproductor solo ofrecen un contenedor: el elemento se MUEVE de uno a otro sin recargarse, así el video se descarga una
// sola vez y no hay que esperar al cambiar de vista. Aquí también vive la sincronía con el audio y el control de conexión.
function SharedVideoProvider({ children }) {
  const { settings } = useSettings();
  const { getAudioElement } = usePlayback();
  const [element] = useState(createVideoElement);
  const videoRef = useRef(element);
  const keyRef = useRef(null);
  const stallsRef = useRef([]);
  const [slots, setSlots] = useState([]);
  const [states, setStates] = useState({});
  const [adjusts, setAdjusts] = useState({});
  const [holding, setHolding] = useState(false);

  const active = slots.length > 0 ? slots[slots.length - 1] : null; // manda la ranura que se montó última
  const video = active?.video ?? null;
  const state = video ? (states[video.key] ?? DEFAULT_STATE) : DEFAULT_STATE;

  const patchState = useCallback((key, patch) => {
    setStates((current) => ({ ...current, [key]: { ...(current[key] ?? DEFAULT_STATE), ...patch } }));
  }, []);

  // La carga se decide con la configuración ACTUAL; el botón "Cargar video" autoriza solo este video
  const autoAllowed = settings.videoLoadMode === 'always' || (settings.videoLoadMode === 'auto' && !isSlowConnection());
  const enabled = Boolean(video) && (autoAllowed || state.userAllowed) && !state.suspended && state.errorCode === null;
  const url = video ? pickUrl(video, active.variant, settings.videoQuality) : null;
  // La miniatura (un fotograma del propio video, guardado localmente) se muestra mientras llega el primer cuadro
  const poster = (video && getImageUrl(`vthumb:${video.key}`)) ?? active?.poster ?? '';

  /* El elemento vive dentro del contenedor de la ranura activa */
  const container = active?.container ?? null;
  useLayoutEffect(() => {
    if (container) {
      if (element.parentNode !== container) container.appendChild(element);
    } else if (element.parentNode) {
      element.parentNode.removeChild(element);
    }
  }, [container, element]);

  /* Fuente: solo se descarga mientras haya una ranura activa y la carga esté permitida */
  useEffect(() => {
    if (!enabled) {
      if (element.getAttribute('src')) {
        element.pause();
        element.removeAttribute('src');
        element.load();
      }
      return;
    }
    if (element.getAttribute('src') !== url) {
      element.poster = poster;
      element.src = url;
    }
  }, [enabled, url, poster, element]);

  /* Errores y trabas */
  useEffect(() => {
    keyRef.current = video?.key ?? null;
    stallsRef.current = [];
  }, [video?.key]);

  useEffect(() => {
    const handleError = () => {
      if (keyRef.current && element.getAttribute('src')) patchState(keyRef.current, { errorCode: element.error?.code ?? 4 });
    };
    const handleWaiting = () => {
      if (!keyRef.current) return;
      const now = Date.now();
      stallsRef.current = [...stallsRef.current.filter((time) => now - time < STALL_WINDOW_MS), now];
      if (stallsRef.current.length >= STALLS_BEFORE_SUSPEND) {
        stallsRef.current = [];
        patchState(keyRef.current, { suspended: true });
      }
    };
    element.addEventListener('error', handleError);
    element.addEventListener('waiting', handleWaiting);
    return () => {
      element.removeEventListener('error', handleError);
      element.removeEventListener('waiting', handleWaiting);
    };
  }, [element, patchState]);

  /* Sincronía con el audio (una sola vez, sin importar dónde se vea) */
  const timing = video ? getVideoTiming(video) : { offset: 0, rate: 1 };
  const adjust = video ? (adjusts[video.key] ?? readVideoAdjust(video.key)) : 0;
  useVideoSync(videoRef, {
    enabled,
    getAudio: getAudioElement,
    offset: timing.offset + adjust,
    rate: timing.rate,
    loop: Boolean(video?.loop),
    audioWaitsVideo: settings.audioWaitsVideo,
    videoWaitsAudio: settings.videoWaitsAudio,
    onHoldChange: setHolding,
  });

  const register = useCallback((slot) => {
    setSlots((list) => [...list.filter((item) => item.id !== slot.id), slot]);
  }, []);
  const unregister = useCallback((id) => setSlots((list) => list.filter((item) => item.id !== id)), []);

  const retry = useCallback(() => {
    stallsRef.current = [];
    if (keyRef.current) patchState(keyRef.current, { errorCode: null, suspended: false, userAllowed: true });
  }, [patchState]);

  const getAdjust = (key) => adjusts[key] ?? readVideoAdjust(key);
  const setAdjust = useCallback((key, seconds) => {
    setAdjusts((current) => ({ ...current, [key]: seconds }));
    saveVideoAdjust(key, seconds);
  }, []);

  const value = {
    register,
    unregister,
    activeId: active?.id ?? null,
    enabled,
    holding: holding && enabled,
    errorCode: state.errorCode,
    suspended: state.suspended,
    poster,
    retry,
    getAdjust,
    setAdjust,
  };

  return <SharedVideoContext.Provider value={value}>{children}</SharedVideoContext.Provider>;
}

export default SharedVideoProvider;

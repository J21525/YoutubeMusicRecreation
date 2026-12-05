import { useEffect } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const GIVE_UP_AFTER_MS = 12_000;
const TICK_MS = 120;

// Mantiene un <video> sin sonido sincronizado con el <audio> de la canción. El AUDIO manda:
//   segundoDelVideo = offset + segundoDelAudio × rate
// - diferencia grande (> 0,3 s, por ejemplo al saltar en la canción): se salta directamente
// - diferencia pequeña: se acelera o frena el video un poco, sin saltos visibles
// - video más corto que el audio: se repite (loop) o se queda en el último fotograma
// - offset negativo: el video espera en su primer fotograma hasta que le toca empezar
// Esperas opcionales para conexiones lentas:
// - audioWaitsVideo: el audio se pausa mientras el video carga (máximo 12 s; si no llega, sigue sin esperar)
// - videoWaitsAudio: el video se detiene mientras el audio carga
// Se revisa unas 8 veces por segundo (no en cada fotograma): el navegador dibuja el video por su cuenta.
export const useVideoSync = (
  videoRef,
  { enabled, getAudio, offset, rate, loop, audioWaitsVideo, videoWaitsAudio, onHoldChange },
) => {
  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video) return undefined;

    let heldAudio = false;
    let holdSince = 0;
    let gaveUp = false;
    let lastSeekAt = 0;

    const setHeld = (value) => {
      if (heldAudio === value) return;
      heldAudio = value;
      onHoldChange?.(value);
    };

    const releaseAudio = () => {
      if (!heldAudio) return;
      setHeld(false);
      getAudio()?.play().catch(() => {});
    };

    const tick = () => {
      const audio = getAudio();
      if (!audio) return;

      // 1) Espera del audio por el video
      const videoReady = video.readyState >= 3;
      if (audioWaitsVideo && !gaveUp) {
        if (!videoReady && !audio.paused && !heldAudio) {
          audio.pause();
          holdSince = Date.now();
          setHeld(true);
        } else if (heldAudio && videoReady) {
          releaseAudio();
        } else if (heldAudio && Date.now() - holdSince > GIVE_UP_AFTER_MS) {
          gaveUp = true;
          releaseAudio();
        }
      }

      // 2) Sincronía
      if (video.readyState < 1) return;
      const raw = offset + audio.currentTime * rate;
      const length = video.duration;
      let target = raw;
      let finished = false;

      if (Number.isFinite(length) && length > 0) {
        if (loop) target = ((raw % length) + length) % length;
        else if (raw >= length) {
          target = Math.max(0, length - 0.05);
          finished = true;
        }
      }
      const notStarted = raw < 0;
      if (notStarted) target = 0;

      const audioStalled = videoWaitsAudio && !audio.paused && audio.readyState < 3;
      const shouldPlay = !audio.paused && !finished && !notStarted && !audioStalled;
      const drift = video.currentTime - target;

      // Saltar es costoso (el navegador pide otro trozo del archivo). Si el video aún está cargando o ya está saltando,
      // se espera más antes de volver a saltar: así no se reinicia la carga una y otra vez y el video puede arrancar.
      const videoBusy = video.seeking || video.readyState < 3;
      const now = Date.now();
      const needsSeek = Math.abs(drift) > 0.3 || ((finished || notStarted) && Math.abs(drift) > 0.1);
      if (needsSeek && now - lastSeekAt > (videoBusy ? 4000 : 700)) {
        video.currentTime = target;
        lastSeekAt = now;
      }
      if (shouldPlay) {
        const correction = Math.abs(drift) <= 0.3 ? clamp(drift * 0.3, -0.08, 0.08) : 0;
        const nextRate = clamp((audio.playbackRate || 1) * rate * (1 - correction), 0.25, 4);
        if (Math.abs(video.playbackRate - nextRate) > 0.01) video.playbackRate = nextRate;
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

    const timer = setInterval(tick, TICK_MS);
    tick();
    return () => {
      clearInterval(timer);
      releaseAudio(); // si el video desaparece, el audio no se queda esperando
    };
  }, [videoRef, enabled, getAudio, offset, rate, loop, audioWaitsVideo, videoWaitsAudio, onHoldChange]);
};

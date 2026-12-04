import { useEffect } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Mantiene un <video> sin sonido sincronizado con el <audio> de la canción.
// El AUDIO manda: cada fotograma se calcula en qué segundo del video debería estar y se corrige la diferencia.
//   segundoDelVideo = offset + segundoDelAudio × rate
// - diferencia grande (> 0,3 s, por ejemplo al saltar en la canción): se salta directamente
// - diferencia pequeña: se acelera o frena el video un poco, sin saltos visibles
// - video más corto que el audio: se repite en bucle (loop) o se queda en el último fotograma
// - offset negativo: el video espera en su primer fotograma hasta que le toca empezar
export const useVideoSync = (videoRef, { enabled, getAudio, offset, rate, loop }) => {
  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video) return undefined;

    let frame;
    const tick = () => {
      const audio = getAudio();
      if (audio && video.readyState >= 1) {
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

        const shouldPlay = !audio.paused && !finished && !notStarted;
        const drift = video.currentTime - target;

        if (Math.abs(drift) > 0.3 || ((finished || notStarted) && Math.abs(drift) > 0.1)) {
          video.currentTime = target;
        }
        if (shouldPlay) {
          const correction = Math.abs(drift) <= 0.3 ? clamp(drift * 0.3, -0.08, 0.08) : 0;
          video.playbackRate = clamp((audio.playbackRate || 1) * rate * (1 - correction), 0.25, 4);
          if (video.paused) video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [videoRef, enabled, getAudio, offset, rate, loop]);
};

import { useEffect, useRef } from 'react';
import { findShortcutAction, isTypingTarget } from '../config/shortcuts.js';
import { useFavorites } from './useFavorites.js';
import { usePlayback } from './usePlayback.js';
import { usePlayer } from './usePlayer.js';
import { useSettings } from './useSettings.js';
import { useUi } from './useUi.js';

const SEEK_SECONDS = 10;
const VOLUME_STEP = 0.05;
// Teclas que se repiten al mantenerlas pulsadas
const REPEATABLE = new Set(['seekBack', 'seekForward', 'volumeUp', 'volumeDown']);

// Atajos globales de reproducción. Los de la pantalla de reproducción grande (letra, cola, cerrar) los atiende
// esa pantalla; aquí solo lo que sirve en cualquier lugar de la app.
export const useShortcuts = () => {
  const { currentTrack, playNext, toggleShuffle, cycleRepeatMode } = usePlayer();
  const { togglePlay, stop, previous, seekTo, volume, changeVolume, toggleMute, getAudioElement } = usePlayback();
  const { isNowPlayingOpen, openNowPlaying, closeNowPlaying, toggleSidePanel } = useUi();
  const { toggleFavorite } = useFavorites();
  const { settings, updateSetting } = useSettings();
  const handlersRef = useRef({});

  // Siempre se usan las funciones de la última pantalla pintada
  useEffect(() => {
    const seekBy = (delta) => {
      const audio = getAudioElement();
      if (audio) seekTo(Math.max(0, Math.min(audio.duration || Infinity, audio.currentTime + delta)));
    };
    handlersRef.current = {
      playPause: togglePlay,
      stop,
      previous,
      next: playNext,
      shuffle: toggleShuffle,
      repeat: cycleRepeatMode,
      seekBack: () => seekBy(-SEEK_SECONDS),
      seekForward: () => seekBy(SEEK_SECONDS),
      volumeUp: () => changeVolume(Math.min(1, Math.round((volume + VOLUME_STEP) * 100) / 100)),
      volumeDown: () => changeVolume(Math.max(0, Math.round((volume - VOLUME_STEP) * 100) / 100)),
      mute: toggleMute,
      favorite: () => currentTrack && toggleFavorite(currentTrack),
      nowPlaying: () => (isNowPlayingOpen ? closeNowPlaying() : openNowPlaying()),
      video: () => updateSetting('musicVideos', !settings.musicVideos),
      // Con la pantalla grande abierta, letra y cola las atiende ella misma (cambian su vista lateral)
      lyrics: () => !isNowPlayingOpen && toggleSidePanel('lyrics'),
      queue: () => !isNowPlayingOpen && toggleSidePanel('queue'),
    };
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      const action = findShortcutAction(event);
      const handler = action && handlersRef.current[action];
      if (!handler) return;
      if (event.repeat && !REPEATABLE.has(action)) return;
      // Con un botón o enlace enfocado, Espacio y Enter ya lo "pulsan": no se duplica la acción
      if (action === 'playPause' && event.key === ' ' && event.target instanceof HTMLElement && ['BUTTON', 'A'].includes(event.target.tagName)) return;
      event.preventDefault();
      handler();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
};

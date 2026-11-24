import { useContext } from 'react';
import { PlaybackContext } from '../context/PlaybackContext.js';

export const usePlayback = () => {
  const context = useContext(PlaybackContext);
  if (!context) throw new Error('usePlayback must be used inside PlaybackProvider');
  return context;
};

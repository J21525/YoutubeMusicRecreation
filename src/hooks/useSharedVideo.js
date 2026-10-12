import { useContext } from 'react';
import { SharedVideoContext } from '../context/SharedVideoContext.js';

export const useSharedVideo = () => {
  const context = useContext(SharedVideoContext);
  if (!context) throw new Error('useSharedVideo must be used inside SharedVideoProvider');
  return context;
};

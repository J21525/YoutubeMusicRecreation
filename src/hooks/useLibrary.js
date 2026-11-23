import { useContext } from 'react';
import { LibraryContext } from '../context/LibraryContext.js';

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used inside LibraryProvider');
  return context;
};

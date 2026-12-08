import { createContext } from 'react';

export const VideoLibraryContext = createContext({ index: null, refreshIndex: () => {}, findVideoFor: () => null });

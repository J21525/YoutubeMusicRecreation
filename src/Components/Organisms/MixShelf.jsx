import { useState } from 'react';
import Shelf from './Shelf.jsx';
import MixCard from '../Molecules/MixCard.jsx';
import { usePlayer } from '../../hooks/usePlayer.js';
import { mapSongToTrack } from '../../utils/mappers.js';

// Colas de reproducción automáticas. Las canciones de cada mix se piden solo al pulsarlo
// (items[].loadSongs), así que mostrar el estante no cuesta ninguna petición extra.
function MixShelf({ title, subtitle, items }) {
  const { playShuffled } = usePlayer();
  const [busyId, setBusyId] = useState(null);

  const handlePlay = async (mix) => {
    setBusyId(mix.id);
    try {
      const songs = await mix.loadSongs();
      playShuffled(songs.map(mapSongToTrack));
    } catch (error) {
      console.error('Could not build mix', error);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Shelf title={title} subtitle={subtitle}>
      {items.map((mix) => (
        <MixCard
          key={mix.id}
          title={mix.title}
          description={mix.description}
          isLoading={busyId === mix.id}
          onPlay={() => handlePlay(mix)}
        />
      ))}
    </Shelf>
  );
}

export default MixShelf;

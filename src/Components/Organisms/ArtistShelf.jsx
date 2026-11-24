import Shelf from './Shelf.jsx';
import ArtistCard from '../Molecules/ArtistCard.jsx';

// items: [{ id, artist: { id, name, ... }, subtitle? }]
function ArtistShelf({ title, subtitle, items }) {
  return (
    <Shelf title={title} subtitle={subtitle}>
      {items.map((item) => (
        <ArtistCard key={item.id} artist={item.artist} subtitle={item.subtitle} />
      ))}
    </Shelf>
  );
}

export default ArtistShelf;

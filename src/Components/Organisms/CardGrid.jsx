import TarjetaCancion from '../Molecules/songCard.jsx';
import EmptyState from '../Molecules/EmptyState.jsx';

// Cuadrícula adaptable de tarjetas (álbumes, canciones o listas)
function CardGrid({ items, onPlayItem, emptyMessage = 'No hay elementos para mostrar.' }) {
  if (items.length === 0) return <EmptyState message={emptyMessage} />;

  return (
    <div className="grid-canciones">
      {items.map((item) => (
        <TarjetaCancion
          key={item.id}
          portada={item.portada}
          titulo={item.titulo}
          subtitulo={item.subtitulo}
          tipo={item.tipo}
          onPlay={() => onPlayItem?.(item, items)}
          titleTo={item.titleTo}
          artist={item.artist}
          subtitlePrefix={item.subtitlePrefix}
          subtitleSuffix={item.subtitleSuffix}
        />
      ))}
    </div>
  );
}

export default CardGrid;

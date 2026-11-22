import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/PlaylistItem.css';

function PlaylistItem({ titulo, subtitulo }) {
  return (
    <li className="playlist-item">
      <AtomoTexto texto={titulo} tipo="menu" />
      <AtomoTexto texto={subtitulo} tipo="secundario" />
    </li>
  );
}

export default PlaylistItem;

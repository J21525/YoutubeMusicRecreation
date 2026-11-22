import { getCoverArtUrl } from '../services/navidromeClient';

// Las canciones usan la portada de su álbum ("al-" es el prefijo que usa Navidrome)
const getSongCover = (song, size) => getCoverArtUrl(`al-${song.albumId}`, size);

// Funciona con canciones de ambas APIs (Subsonic y nativa)
export const mapSongToTrack = (song) => ({
  id: song.id,
  title: song.title,
  artist: song.artist,
  album: song.album,
  duration: song.duration, // en segundos
  coverUrl: getSongCover(song, 300),
});

export const mapSongToCard = (song) => ({
  id: song.id,
  kind: 'song',
  tipo: 'cancion',
  titulo: song.title,
  subtitulo: song.playCount
    ? `${song.artist} - ${song.playCount} reproducciones`
    : `${song.artist} - ${song.album}`,
  portada: getSongCover(song, 400),
  track: mapSongToTrack(song),
});

export const mapAlbumToCard = (album) => ({
  id: album.id,
  kind: 'album',
  tipo: 'album',
  titulo: album.name,
  subtitulo: `Álbum - ${album.artist}`,
  portada: getCoverArtUrl(album.coverArt, 400),
});

export const mapPlaylistToCard = (playlist) => ({
  id: playlist.id,
  kind: 'playlist',
  tipo: 'album',
  titulo: playlist.name,
  subtitulo: `Lista - ${playlist.songCount} canciones`,
  portada: getCoverArtUrl(playlist.coverArt, 400),
});
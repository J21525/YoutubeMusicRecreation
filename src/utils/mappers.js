import { getCoverArtUrl } from '../services/navidromeClient';

const getSongCover = (song, size) => getCoverArtUrl(`al-${song.albumId}`, size);

export const mapSongToTrack = (song) => ({
  id: song.id,
  albumId: song.albumId,
  artistId: song.artistId,
  title: song.title,
  artist: song.artist,
  album: song.album,
  duration: song.duration,
  coverUrl: getSongCover(song, 300),
});

export const mapSongToCard = (song) => ({
  id: song.id,
  kind: 'song',
  tipo: 'cancion',
  titulo: song.title,
  portada: getSongCover(song, 400),
  titleTo: song.albumId ? `/album/${song.albumId}` : undefined,
  artist: song.artistId ? { id: song.artistId, name: song.artist } : null,
  subtitulo: song.artist,
  subtitleSuffix: song.playCount
    ? ` - ${song.playCount} reproducciones`
    : ` - ${song.album}`,
  track: mapSongToTrack(song),
});

export const mapAlbumToCard = (album) => ({
  id: album.id,
  kind: 'album',
  tipo: 'album',
  titulo: album.name,
  portada: getCoverArtUrl(album.coverArt, 400),
  titleTo: `/album/${album.id}`,
  artist: album.artistId ? { id: album.artistId, name: album.artist } : null,
  subtitulo: album.artist,
  subtitlePrefix: 'Álbum - ',
});

// Las playlists no tienen página propia todavía: se reproducen con la portada
export const mapPlaylistToCard = (playlist) => ({
  id: playlist.id,
  kind: 'playlist',
  tipo: 'album',
  titulo: playlist.name,
  portada: getCoverArtUrl(playlist.coverArt, 400),
  subtitulo: `Lista - ${playlist.songCount} canciones`,
});
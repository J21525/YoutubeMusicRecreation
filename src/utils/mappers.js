import { getCoverArtUrl } from '../services/navidromeClient';

// Las canciones usan la portada de su álbum ("al-" es el prefijo que usa Navidrome)
export const getSongCoverUrl = (song, size) => getCoverArtUrl(`al-${song.albumId}`, size);

// Foto del artista ("ar-" es el prefijo de Navidrome para artistas)
export const getArtistPhotoUrl = (artist, size = 300) =>
  getCoverArtUrl(artist.coverArt ?? `ar-${artist.id}`, size);

export const getAlbumCoverUrl = (album, size = 400) => getCoverArtUrl(album.coverArt, size);

// Funciona con canciones de ambas APIs (Subsonic y nativa)
export const mapSongToTrack = (song) => ({
  id: song.id,
  albumId: song.albumId,
  artistId: song.artistId,
  title: song.title,
  artist: song.artist,
  album: song.album,
  duration: song.duration,
  coverUrl: getSongCoverUrl(song, 300),
  // Datos extra para la pantalla de reproducción
  year: song.year || null,
  genre: song.genre ?? song.genres?.[0]?.name ?? null,
  suffix: song.suffix ?? null,
  bitRate: song.bitRate ?? null,
  starred: Boolean(song.starred),
  playCount: song.playCount ?? null,
  trackNumber: song.trackNumber ?? song.track ?? null,
});

export const mapSongToCard = (song) => ({
  id: song.id,
  kind: 'song',
  tipo: 'cancion',
  titulo: song.title,
  portada: getSongCoverUrl(song, 400),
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
  portada: getAlbumCoverUrl(album),
  titleTo: `/album/${album.id}`,
  artist: album.artistId ? { id: album.artistId, name: album.artist } : null,
  subtitulo: album.artist,
  subtitlePrefix: 'Álbum - ',
});

export const mapPlaylistToCard = (playlist) => ({
  id: playlist.id,
  kind: 'playlist',
  tipo: 'album',
  titulo: playlist.name,
  portada: getCoverArtUrl(playlist.coverArt ?? `pl-${playlist.id}`, 400),
  titleTo: `/playlist/${playlist.id}`,
  subtitulo: `Lista - ${playlist.songCount ?? 0} canciones`,
});

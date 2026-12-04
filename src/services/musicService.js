import { navidromeClient } from './navidromeClient';
import { nativeClient } from './navidromeNativeClient';

// Navidrome siempre responde con un envoltorio "subsonic-response"
const unwrap = (data) => {
  const response = data['subsonic-response'];
  if (response.status !== 'ok') {
    throw new Error(response.error?.message ?? 'Navidrome request failed');
  }
  return response;
};

/* ---------- Álbumes ---------- */

export const getAlbumList = async (type = 'recent', size = 12, offset = 0, extraParams = {}) => {
  const { data } = await navidromeClient.get('/getAlbumList2', {
    params: { type, size, offset, ...extraParams },
  });
  return unwrap(data).albumList2?.album ?? [];
};

export const getAlbumDetails = async (albumId) => {
  const { data } = await navidromeClient.get('/getAlbum', { params: { id: albumId } });
  return unwrap(data).album; // incluye album.song[]
};

export const getAlbumTracks = async (albumId) => {
  const album = await getAlbumDetails(albumId);
  return album?.song ?? [];
};

/* ---------- Artistas ---------- */

export const getArtists = async () => {
  const { data } = await navidromeClient.get('/getArtists');
  const indexes = unwrap(data).artists?.index ?? [];
  return indexes.flatMap((index) => index.artist ?? []);
};

export const getArtistDetails = async (artistId) => {
  const { data } = await navidromeClient.get('/getArtist', { params: { id: artistId } });
  return unwrap(data).artist; // incluye artist.album[]
};

export const getArtistInfo = async (artistId) => {
  const { data } = await navidromeClient.get('/getArtistInfo2', { params: { id: artistId } });
  return unwrap(data).artistInfo2 ?? {};
};

// Todo lo que necesita la página de un artista, en paralelo
export const getArtistPage = async (artistId) => {
  const artist = await getArtistDetails(artistId);
  const albums = artist?.album ?? [];

  const [info, albumsWithSongs] = await Promise.all([
    getArtistInfo(artistId).catch(() => ({})), // la info extra es opcional
    Promise.all(albums.map((album) => getAlbumDetails(album.id).catch(() => null))),
  ]);

  const songs = albumsWithSongs.flatMap((album) => album?.song ?? []);
  return { artist, info, songs };
};

/* ---------- Canciones ---------- */

// extraParams admite { genre, fromYear, toYear }: Navidrome filtra las canciones al azar por ellos
export const getRandomSongs = async (size = 12, extraParams = {}) => {
  const { data } = await navidromeClient.get('/getRandomSongs', { params: { size, ...extraParams } });
  return unwrap(data).randomSongs?.song ?? [];
};

// Top: canciones ordenadas por reproducciones (API nativa)
export const getTopSongs = async (size = 20) => {
  const { data } = await nativeClient.get('/api/song', {
    params: { _start: 0, _end: size, _sort: 'playCount', _order: 'DESC' },
  });
  return data.filter((song) => song.playCount > 0);
};

// Todas las pistas, paginadas y ordenadas por título (API nativa)
export const getAllSongs = async (offset = 0, size = 60) => {
  const { data } = await nativeClient.get('/api/song', {
    params: { _start: offset, _end: offset + size, _sort: 'title', _order: 'ASC' },
  });
  return data;
};

// Solo canciones (para buscar covers, remixes, versiones en vivo...)
export const searchSongs = async (query, count = 60) => {
  const { data } = await navidromeClient.get('/search3', {
    params: { query, songCount: count, albumCount: 0, artistCount: 0 },
  });
  return unwrap(data).searchResult3?.song ?? [];
};

// Canciones escuchadas más recientemente por ESTE usuario (API nativa, ordenadas por la fecha de última escucha)
export const getRecentlyPlayedSongs = async (size = 60) => {
  const { data } = await nativeClient.get('/api/song', {
    params: { _start: 0, _end: size, _sort: 'playDate', _order: 'DESC' },
  });
  return data.filter((song) => song.playCount > 0 && song.playDate && !song.playDate.startsWith('0001'));
};

// Canciones parecidas a una dada (Navidrome las busca con sus agentes, por ejemplo Last.fm).
// Puede devolver una lista vacía si el servidor no tiene esa información.
export const getSimilarSongs = async (songId, count = 30) => {
  const { data } = await navidromeClient.get('/getSimilarSongs2', { params: { id: songId, count } });
  return unwrap(data).similarSongs2?.song ?? [];
};

// Todos los datos de una pista. La API nativa devuelve el registro completo (ruta, formato,
// ReplayGain, etiquetas...); si falla, usamos la API Subsonic, que trae menos campos.
export const getSongDetails = async (songId) => {
  try {
    const { data } = await nativeClient.get(`/api/song/${songId}`);
    return data;
  } catch {
    const { data } = await navidromeClient.get('/getSong', { params: { id: songId } });
    return unwrap(data).song;
  }
};

export const getStarredSongs = async () => {
  const { data } = await navidromeClient.get('/getStarred2');
  return unwrap(data).starred2?.song ?? [];
};

export const starSong = async (songId) => {
  await navidromeClient.get('/star', { params: { id: songId } });
};

export const unstarSong = async (songId) => {
  await navidromeClient.get('/unstar', { params: { id: songId } });
};

// Avisa a Navidrome que una canción se escuchó (sube su contador)
export const scrobbleSong = async (songId) => {
  try {
    await navidromeClient.get('/scrobble', { params: { id: songId, submission: true } });
  } catch (error) {
    console.error('Scrobble failed', error);
  }
};

/* ---------- Géneros ---------- */

export const getGenres = async () => {
  const { data } = await navidromeClient.get('/getGenres');
  const genres = unwrap(data).genres?.genre ?? [];
  return [...genres].sort((a, b) => (b.songCount ?? 0) - (a.songCount ?? 0));
};

export const getSongsByGenre = async (genre, count = 500) => {
  const { data } = await navidromeClient.get('/getSongsByGenre', {
    params: { genre, count },
  });
  return unwrap(data).songsByGenre?.song ?? [];
};

/* ---------- Listas de reproducción ---------- */

export const getPlaylists = async () => {
  const { data } = await navidromeClient.get('/getPlaylists');
  return unwrap(data).playlists?.playlist ?? [];
};

export const getPlaylistDetails = async (playlistId) => {
  const { data } = await navidromeClient.get('/getPlaylist', { params: { id: playlistId } });
  return unwrap(data).playlist; // incluye playlist.entry[]
};

export const getPlaylistTracks = async (playlistId) => {
  const playlist = await getPlaylistDetails(playlistId);
  return playlist?.entry ?? [];
};

// Crea una lista (con una canción inicial opcional) y devuelve la lista creada
export const createPlaylist = async (name, songId) => {
  const params = { name };
  if (songId) params.songId = songId;
  const { data } = await navidromeClient.get('/createPlaylist', { params });
  return unwrap(data).playlist;
};

export const deletePlaylist = async (playlistId) => {
  await navidromeClient.get('/deletePlaylist', { params: { id: playlistId } });
};

export const addSongToPlaylist = async (playlistId, songId) => {
  await navidromeClient.get('/updatePlaylist', {
    params: { playlistId, songIdToAdd: songId },
  });
};

export const removeSongFromPlaylist = async (playlistId, songIndex) => {
  await navidromeClient.get('/updatePlaylist', {
    params: { playlistId, songIndexToRemove: songIndex },
  });
};

/* ---------- Búsqueda ---------- */

export const searchLibrary = async (query) => {
  const text = (query ?? '').trim();
  if (!text) return { songs: [], albums: [], artists: [], playlists: [] };

  const [searchResponse, playlists] = await Promise.all([
    navidromeClient.get('/search3', {
      params: { query: text, artistCount: 12, albumCount: 30, songCount: 40 },
    }),
    getPlaylists().catch(() => []),
  ]);

  const result = unwrap(searchResponse.data).searchResult3 ?? {};
  const lowerText = text.toLowerCase();

  return {
    songs: result.song ?? [],
    albums: result.album ?? [],
    artists: result.artist ?? [],
    // search3 no incluye listas de reproducción: las filtramos por nombre
    playlists: playlists.filter((playlist) => playlist.name?.toLowerCase().includes(lowerText)),
  };
};

/* ---------- Letras ---------- */

// Prefiere la letra sincronizada si existe
export const getLyrics = async (songId) => {
  const { data } = await navidromeClient.get('/getLyricsBySongId', { params: { id: songId } });
  const options = unwrap(data).lyricsList?.structuredLyrics ?? [];
  const best = options.find((option) => option.synced) ?? options[0];
  if (!best) return null;
  return {
    isSynced: Boolean(best.synced),
    lines: (best.line ?? []).map((line) => ({ startMs: line.start ?? 0, text: line.value })),
  };
};

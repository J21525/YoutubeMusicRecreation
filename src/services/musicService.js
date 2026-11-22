import { navidromeClient } from './navidromeClient';
import { nativeClient } from './navidromeNativeClient';

const unwrap = (data) => {
  const response = data['subsonic-response'];
  if (response.status !== 'ok') {
    throw new Error(response.error?.message ?? 'Navidrome request failed');
  }
  return response;
};

export const getAlbumList = async (type = 'recent', size = 12) => {
  const { data } = await navidromeClient.get('/getAlbumList2', {
    params: { type, size },
  });
  return unwrap(data).albumList2?.album ?? [];
};

export const getRandomSongs = async (size = 12) => {
  const { data } = await navidromeClient.get('/getRandomSongs', {
    params: { size },
  });
  return unwrap(data).randomSongs?.song ?? [];
};

export const getPlaylists = async () => {
  const { data } = await navidromeClient.get('/getPlaylists');
  return unwrap(data).playlists?.playlist ?? [];
};

// Top: canciones ordenadas por reproducciones (API nativa)
export const getTopSongs = async (size = 20) => {
  const { data } = await nativeClient.get('/api/song', {
    params: { _start: 0, _end: size, _sort: 'playCount', _order: 'DESC' },
  });
  return data.filter((song) => song.playCount > 0); // ignora las que nunca se tocaron
};

// Para reproducir un álbum completo
export const getAlbumTracks = async (albumId) => {
  const { data } = await navidromeClient.get('/getAlbum', { params: { id: albumId } });
  return unwrap(data).album?.song ?? [];
};

// Para reproducir una lista de reproducción completa
export const getPlaylistTracks = async (playlistId) => {
  const { data } = await navidromeClient.get('/getPlaylist', { params: { id: playlistId } });
  return unwrap(data).playlist?.entry ?? [];
};

// Avisa a Navidrome que una canción se escuchó (sube su contador)
export const scrobbleSong = async (songId) => {
  try {
    await navidromeClient.get('/scrobble', { params: { id: songId, submission: true } });
  } catch (error) {
    console.error('Scrobble failed', error);
  }
};
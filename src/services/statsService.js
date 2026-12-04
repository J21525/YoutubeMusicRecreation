import { nativeClient } from './navidromeNativeClient.js';
import { navidromeClient } from './navidromeClient.js';
import { getArtists, getGenres, getPlaylists, getStarredSongs } from './musicService.js';
import { readHistory, historyToPlays } from '../utils/listeningHistory.js';
import { summarizePlays } from '../utils/statsAggregation.js';

const SONG_PAGE_SIZE = 500;
const MAX_SONG_PAGES = 20; // hasta 10 000 canciones escuchadas
const ALBUM_PAGE_SIZE = 500;
const MAX_ALBUM_PAGES = 40; // hasta 20 000 álbumes

/* ---------- Estadísticas de la biblioteca (iguales para todos los usuarios) ---------- */

// Recorre los álbumes por páginas: de ahí salen el total de canciones, la duración y los años
const fetchAllAlbums = async () => {
  const albums = [];
  for (let page = 0; page < MAX_ALBUM_PAGES; page += 1) {
    const { data } = await navidromeClient.get('/getAlbumList2', {
      params: { type: 'alphabeticalByName', size: ALBUM_PAGE_SIZE, offset: page * ALBUM_PAGE_SIZE },
    });
    const batch = data['subsonic-response']?.albumList2?.album ?? [];
    albums.push(...batch);
    if (batch.length < ALBUM_PAGE_SIZE) break;
  }
  return albums;
};

export const loadLibraryStats = async () => {
  const [albums, artists, genres] = await Promise.all([fetchAllAlbums(), getArtists(), getGenres()]);

  let totalSongs = 0;
  let totalSeconds = 0;
  const decades = new Map();
  const artistSongs = new Map();
  albums.forEach((album) => {
    const songs = album.songCount ?? 0;
    totalSongs += songs;
    totalSeconds += album.duration ?? 0;
    if (album.year) {
      const decade = Math.floor(album.year / 10) * 10;
      decades.set(decade, (decades.get(decade) ?? 0) + songs);
    }
    const key = album.artistId ?? album.artist;
    if (key) {
      const entry = artistSongs.get(key) ?? { id: album.artistId, name: album.artist, songs: 0, albums: 0 };
      entry.songs += songs;
      entry.albums += 1;
      artistSongs.set(key, entry);
    }
  });

  const years = albums.map((album) => album.year).filter(Boolean);
  return {
    totalAlbums: albums.length,
    totalArtists: artists.length,
    totalSongs,
    totalMinutes: Math.round(totalSeconds / 60),
    totalGenres: genres.length,
    oldestYear: years.length ? Math.min(...years) : null,
    newestYear: years.length ? Math.max(...years) : null,
    topGenres: genres.slice(0, 10).map((genre) => ({ name: genre.value, songs: genre.songCount ?? 0, albums: genre.albumCount ?? 0 })),
    topArtists: [...artistSongs.values()].sort((a, b) => b.songs - a.songs).slice(0, 10),
    decades: [...decades.entries()].sort((a, b) => a[0] - b[0]).map(([decade, songs]) => ({ decade, songs })),
  };
};

/* ---------- Estadísticas del usuario ---------- */

// Canciones con al menos una reproducción, de la más a la menos escuchada (API nativa: contador por usuario)
export const fetchPlayedSongs = async () => {
  const played = [];
  for (let page = 0; page < MAX_SONG_PAGES; page += 1) {
    const { data } = await nativeClient.get('/api/song', {
      params: { _start: page * SONG_PAGE_SIZE, _end: (page + 1) * SONG_PAGE_SIZE, _sort: 'playCount', _order: 'DESC' },
    });
    const batch = data.filter((song) => song.playCount > 0);
    played.push(...batch);
    if (batch.length < SONG_PAGE_SIZE) break;
  }
  return played;
};

const songToPlay = (song) => ({
  id: song.id,
  title: song.title,
  artist: song.artist,
  artistId: song.artistId,
  album: song.album,
  albumId: song.albumId,
  genre: song.genre ?? song.genres?.[0]?.name ?? null,
  year: song.year || null,
  duration: song.duration ?? 0,
  count: song.playCount ?? 0,
  timestamp: song.playDate ? Date.parse(song.playDate) || null : null,
});

// "Siempre": lo que Navidrome ha contado para esta cuenta, más lo que esta web ha anotado
export const loadUserStats = async () => {
  const [playedSongs, starred, playlists] = await Promise.all([
    fetchPlayedSongs(),
    getStarredSongs().catch(() => []),
    getPlaylists().catch(() => []),
  ]);

  const summary = summarizePlays(playedSongs.map(songToPlay), 10);
  return {
    ...summary,
    starredCount: starred.length,
    playlistCount: playlists.length,
    trackedPlays: readHistory().length,
  };
};

/* ---------- Wrapped ---------- */

// Reproducciones para el Wrapped, según la FUENTE que elige la persona al crearlo:
//  - 'page'      el historial que anota esta web (fechas exactas; solo existe desde que se usa)
//  - 'navidrome' lo que Navidrome ha contado para el usuario. "Todo el tiempo" usa los contadores completos; con un lapso
//                concreto es APROXIMADO: cada canción cuenta una vez, según la fecha de su última escucha
export const loadWrappedPlays = async ({ from, to, source, isAll }) => {
  const inRange = (timestamp) => timestamp && timestamp >= from && timestamp <= to;

  if (source === 'page') {
    const plays = historyToPlays(readHistory()).filter((play) => (isAll ? true : inRange(play.timestamp)));
    return { plays, source: 'page' };
  }

  const played = (await fetchPlayedSongs()).map(songToPlay);
  if (isAll) return { plays: played, source: 'navidrome' };
  return {
    plays: played.filter((play) => inRange(play.timestamp)).map((play) => ({ ...play, count: 1 })),
    source: 'navidrome-approx',
  };
};

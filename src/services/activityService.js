import { getRecentlyPlayedSongs } from './musicService.js';
import { readHistory, readPlaylistActivity } from '../utils/listeningHistory.js';

// Actividad reciente del usuario, juntando dos fuentes:
//  - Navidrome: la fecha de la última escucha de cada canción (incluye lo escuchado en otras apps)
//  - Esta web: cada reproducción anotada (con fecha) y cada lista reproducida
export const loadActivity = async () => {
  const navidromeSongs = await getRecentlyPlayedSongs(100).catch(() => []);
  const history = readHistory();

  const songs = new Map();
  const keepNewest = (id, entry) => {
    const current = songs.get(id);
    if (!current || entry.ts > current.ts) songs.set(id, { ...entry, plays: (current?.plays ?? 0) });
  };

  navidromeSongs.forEach((song) =>
    keepNewest(song.id, {
      ts: Date.parse(song.playDate) || 0,
      song: {
        id: song.id, title: song.title, artist: song.artist, artistId: song.artistId, album: song.album,
        albumId: song.albumId, duration: song.duration, year: song.year, genre: song.genre, suffix: song.suffix,
      },
    }),
  );
  history.forEach((entry) =>
    keepNewest(entry.s, {
      ts: entry.ts,
      song: { id: entry.s, title: entry.t, artist: entry.a, artistId: entry.ai, album: entry.b, albumId: entry.bi, duration: entry.d, year: entry.y, genre: entry.g },
    }),
  );
  history.forEach((entry) => {
    const current = songs.get(entry.s);
    if (current) current.plays += 1;
  });

  const songList = [...songs.values()].sort((a, b) => b.ts - a.ts).slice(0, 100);

  // Artistas: a partir de esas mismas canciones recientes
  const artists = new Map();
  songList.forEach((item) => {
    const key = item.song.artistId ?? item.song.artist;
    if (!key) return;
    const entry = artists.get(key) ?? { id: item.song.artistId, name: item.song.artist, ts: 0, plays: 0, songs: 0 };
    entry.ts = Math.max(entry.ts, item.ts);
    entry.plays += Math.max(item.plays, 1);
    entry.songs += 1;
    artists.set(key, entry);
  });

  // Listas: solo las que se reprodujeron desde esta web
  const playlists = new Map();
  readPlaylistActivity().forEach((event) => {
    const entry = playlists.get(event.id) ?? { id: event.id, name: event.name, ts: 0, plays: 0 };
    entry.ts = Math.max(entry.ts, event.ts);
    entry.plays += 1;
    entry.name = event.name || entry.name;
    playlists.set(event.id, entry);
  });

  const now = Date.now();
  const since = (days) => history.filter((entry) => entry.ts >= now - days * 86_400_000).length;

  return {
    songs: songList,
    artists: [...artists.values()].sort((a, b) => b.ts - a.ts),
    playlists: [...playlists.values()].sort((a, b) => b.ts - a.ts),
    counts: { today: since(1), week: since(7), month: since(30) },
  };
};

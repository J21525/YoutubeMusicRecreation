// Catálogo del feed de la página principal. Funciona como el de YouTube: al bajar se van
// generando más secciones, cada una basada en un aspecto distinto (lo que escuchaste,
// tus artistas, tus géneros, colas automáticas...).
//
// Cada sección tiene:
//   id    identificador único
//   kind  cómo se dibuja: 'quickPicks' | 'carousel' | 'artists' | 'mixes'
//   load  función ASYNC (definida aquí, a nivel de módulo, para que su resultado se guarde en caché)
//         que devuelve { title, subtitle?, items }. Si items viene vacío, la sección no se muestra.
//
// Para agregar una sección nueva basta con añadir un objeto a FEED_SECTIONS.

import {
  getAlbumList,
  getArtistPage,
  getArtists,
  getPlaylists,
  getRandomSongs,
  getSongsByGenre,
} from '../services/musicService.js';
import {
  loadGenres,
  loadRecentAlbums,
  loadStarredSongs,
  loadTopSongs,
} from '../services/libraryData.js';
import { mapAlbumToCard, mapPlaylistToCard, mapSongToCard } from '../utils/mappers.js';
import { shuffleArray } from '../utils/shuffle.js';

const SECTION_SIZE = 20;
const EMPTY = { title: '', items: [] };

const songGenre = (song) => song.genre ?? song.genres?.[0]?.name ?? null;

const uniqueById = (songs) => {
  const seen = new Set();
  return songs.filter((song) => !seen.has(song.id) && seen.add(song.id));
};

/* ---------- Datos derivados de lo que más se escucha ---------- */

// Géneros ordenados por reproducciones; si aún no hay historial, usa los más grandes de la biblioteca
const loadTopGenreNames = async () => {
  const topSongs = await loadTopSongs();
  const totals = new Map();
  topSongs.forEach((song) => {
    const genre = songGenre(song);
    if (genre) totals.set(genre, (totals.get(genre) ?? 0) + Math.max(song.playCount ?? 1, 1));
  });
  const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  if (ranked.length >= 3) return ranked;

  const genres = await loadGenres();
  return [...ranked, ...genres.map((genre) => genre.value).filter((name) => !ranked.includes(name))];
};

const rankArtists = (songs) => {
  const totals = new Map();
  songs.forEach((song) => {
    if (!song.artistId) return;
    const entry = totals.get(song.artistId) ?? { id: song.artistId, name: song.artist, plays: 0 };
    entry.plays += song.playCount ?? 0;
    totals.set(song.artistId, entry);
  });
  return [...totals.values()].sort((a, b) => b.plays - a.plays);
};

/* ---------- Fábricas de secciones ---------- */

const albumsSection = (id, title, fetchAlbums) => ({
  id,
  kind: 'carousel',
  load: async () => ({ title, items: (await fetchAlbums()).map(mapAlbumToCard) }),
});

// "Dado que escuchaste X": álbumes del mismo género que uno de los escuchados recientemente
const becauseYouListened = (index) => ({
  id: `because-${index}`,
  kind: 'carousel',
  load: async () => {
    const recent = await loadRecentAlbums();
    const base = recent[index];
    if (!base) return EMPTY;

    const related = base.genre
      ? await getAlbumList('byGenre', SECTION_SIZE + 1, 0, { genre: base.genre })
      : await getAlbumList('random', SECTION_SIZE);

    return {
      title: `Dado que escuchaste «${base.name}»`,
      subtitle: base.genre ? `Más de ${base.genre}` : undefined,
      items: related
        .filter((album) => album.id !== base.id)
        .slice(0, SECTION_SIZE)
        .map(mapAlbumToCard),
    };
  },
});

const genreSpotlight = (index) => ({
  id: `genre-${index}`,
  kind: 'carousel',
  load: async () => {
    const genre = (await loadTopGenreNames())[index];
    if (!genre) return EMPTY;
    const albums = await getAlbumList('byGenre', SECTION_SIZE, 0, { genre });
    return { title: `Lo mejor de ${genre}`, items: albums.map(mapAlbumToCard) };
  },
});

const DISCOVERY_TITLES = ['Para descubrir', 'Algo diferente', 'Joyas de tu biblioteca', 'Sorpréndeme'];
const discovery = (index) =>
  albumsSection(`discovery-${index}`, DISCOVERY_TITLES[index % DISCOVERY_TITLES.length], () =>
    getAlbumList('random', SECTION_SIZE),
  );

/* ---------- Catálogo ---------- */

export const FEED_SECTIONS = [
  {
    id: 'quick-picks',
    kind: 'quickPicks',
    load: async () => {
      const top = await loadTopSongs();
      const songs = top.length >= 8 ? shuffleArray(top).slice(0, 16) : await getRandomSongs(16);
      return {
        title: 'Selección rápida',
        subtitle: top.length >= 8 ? 'Empieza con tus canciones más escuchadas' : 'Canciones al azar de tu biblioteca',
        items: songs.map(mapSongToCard),
      };
    },
  },
  becauseYouListened(0),
  {
    id: 'recommended',
    kind: 'carousel',
    load: async () => {
      const picks = (await loadTopGenreNames()).slice(0, 3);
      const lists = await Promise.all(picks.map((genre) => getSongsByGenre(genre, 60).catch(() => [])));
      const songs = uniqueById(shuffleArray(lists.flat())).slice(0, SECTION_SIZE);
      return {
        title: 'Recomendados para ti',
        subtitle: picks.length > 0 ? `Basado en ${picks.join(', ')}` : undefined,
        items: songs.map(mapSongToCard),
      };
    },
  },
  {
    id: 'top-artists',
    kind: 'artists',
    load: async () => {
      const ranked = rankArtists(await loadTopSongs());
      if (ranked.length >= 4) {
        return {
          title: 'Artistas más escuchados',
          items: ranked.slice(0, 12).map((entry) => ({
            id: entry.id,
            artist: { id: entry.id, name: entry.name },
            subtitle: `${entry.plays} reproducciones`,
          })),
        };
      }
      // Sin historial suficiente: los artistas con más álbumes
      const artists = await getArtists();
      const byAlbums = [...artists].sort((a, b) => (b.albumCount ?? 0) - (a.albumCount ?? 0));
      return {
        title: 'Artistas destacados',
        items: byAlbums.slice(0, 12).map((artist) => ({ id: artist.id, artist })),
      };
    },
  },
  {
    id: 'mixes',
    kind: 'mixes',
    load: async () => {
      const [genres, top, starred] = await Promise.all([
        loadTopGenreNames(),
        loadTopSongs(),
        loadStarredSongs().catch(() => []),
      ]);

      const items = [
        {
          id: 'random',
          title: 'Mix aleatorio',
          description: 'Canciones al azar de toda tu biblioteca',
          loadSongs: () => getRandomSongs(60),
        },
      ];
      if (starred.length > 0) {
        items.push({
          id: 'favorites',
          title: 'Mix de favoritas',
          description: `${starred.length} canciones que marcaste con corazón`,
          loadSongs: loadStarredSongs,
        });
      }
      genres.slice(0, 3).forEach((genre) =>
        items.push({
          id: `genre-${genre}`,
          title: `Mix ${genre}`,
          description: `Lo mejor de ${genre} en tu biblioteca`,
          loadSongs: () => getSongsByGenre(genre, 100),
        }),
      );
      rankArtists(top)
        .slice(0, 2)
        .forEach((artist) =>
          items.push({
            id: `artist-${artist.id}`,
            title: `Mix de ${artist.name}`,
            description: 'Toda su música en tu biblioteca',
            loadSongs: async () => (await getArtistPage(artist.id)).songs,
          }),
        );

      return {
        title: 'Mixes para ti',
        subtitle: 'Colas automáticas: un clic y suenan en aleatorio',
        items,
      };
    },
  },
  albumsSection('newest', 'Lanzamientos recientes', () => getAlbumList('newest', SECTION_SIZE)),
  becauseYouListened(1),
  {
    id: 'rediscover',
    kind: 'carousel',
    load: async () => {
      const starred = await loadStarredSongs().catch(() => []);
      return {
        title: 'Redescubre tus favoritas',
        items: shuffleArray(starred).slice(0, SECTION_SIZE).map(mapSongToCard),
      };
    },
  },
  genreSpotlight(0),
  albumsSection('frequent', 'Más reproducidos', () => getAlbumList('frequent', SECTION_SIZE)),
  {
    id: 'decade',
    kind: 'carousel',
    load: async () => {
      const top = await loadTopSongs();
      const counts = new Map();
      top.forEach((song) => {
        if (!song.year) return;
        const decade = Math.floor(song.year / 10) * 10;
        counts.set(decade, (counts.get(decade) ?? 0) + 1);
      });
      const decade = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 1990;
      const albums = await getAlbumList('byYear', SECTION_SIZE, 0, { fromYear: decade, toYear: decade + 9 });
      return { title: `Música de los ${decade}`, items: albums.map(mapAlbumToCard) };
    },
  },
  becauseYouListened(2),
  {
    id: 'playlists',
    kind: 'carousel',
    load: async () => ({
      title: 'Tus listas de reproducción',
      items: (await getPlaylists()).map(mapPlaylistToCard),
    }),
  },
  genreSpotlight(1),
  discovery(0),
  albumsSection('recent', 'Escuchado recientemente', () => loadRecentAlbums()),
  genreSpotlight(2),
  discovery(1),
  discovery(2),
  discovery(3),
];

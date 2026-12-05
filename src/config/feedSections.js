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
// Orden del feed:
//   - FIXED_FEED_SECTIONS siempre va primero y en este orden.
//   - DYNAMIC_FEED_SECTIONS se baraja en cada carga, y además sus datos se eligen al azar
//     (qué álbum se toma como base, qué géneros, qué década...), así "Recargar" siempre cambia algo.
//
// Para agregar una sección nueva basta con añadirla a una de las dos listas.

import {
  getAlbumList,
  getArtistPage,
  getArtists,
  getPlaylists,
  getRandomSongs,
  getSimilarSongs,
  getSongsByGenre,
  searchSongs,
} from '../services/musicService.js';
import {
  loadGenres,
  loadRecentlyPlayedSongs,
  loadShuffled,
  loadShuffledTopSongs,
  loadYearCounts,
  loadRecentAlbums,
  loadShuffledDecades,
  loadShuffledGenreNames,
  loadShuffledRecentAlbums,
  loadStarredSongs,
  loadTopSongs,
} from '../services/libraryData.js';
import { getSongCoverUrl, mapAlbumToCard, mapPlaylistToCard, mapSongToCard } from '../utils/mappers.js';
import { shuffleArray } from '../utils/shuffle.js';
import { getVideoIndex } from '../services/musicVideoService.js';
import { findVideo } from '../utils/musicVideoMatching.js';
import { readStoredSettings } from '../utils/settingsStorage.js';
import { historySince, rankHistorySongs } from '../utils/listeningHistory.js';
import { MOODS, REGIONS, decadeLabel, matchGenreNames } from './mixCatalog.js';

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

// "Dado que escuchaste X": álbumes del mismo género que uno de los escuchados recientemente.
// El álbum base se elige al azar (cada sección toma uno distinto del orden barajado).
const becauseYouListened = (index) => ({
  id: `because-${index}`,
  kind: 'carousel',
  load: async () => {
    const shuffledRecent = await loadShuffledRecentAlbums();
    const base = shuffledRecent[index];
    if (!base) return EMPTY;

    const related = base.genre
      ? await getAlbumList('byGenre', SECTION_SIZE * 3, 0, { genre: base.genre })
      : await getAlbumList('random', SECTION_SIZE);

    return {
      title: `Dado que escuchaste «${base.name}»`,
      subtitle: base.genre ? `Más de ${base.genre}` : undefined,
      items: shuffleArray(related.filter((album) => album.id !== base.id))
        .slice(0, SECTION_SIZE)
        .map(mapAlbumToCard),
    };
  },
});

// "Lo mejor de {género}": cada sección toma un género distinto del orden barajado
const genreSpotlight = (index) => ({
  id: `genre-${index}`,
  kind: 'carousel',
  load: async () => {
    const genre = (await loadShuffledGenreNames(await loadTopGenreNames()))[index];
    if (!genre) return EMPTY;
    const albums = await getAlbumList('byGenre', SECTION_SIZE * 3, 0, { genre });
    return {
      title: `Lo mejor de ${genre}`,
      items: shuffleArray(albums).slice(0, SECTION_SIZE).map(mapAlbumToCard),
    };
  },
});

const DISCOVERY_TITLES = ['Para descubrir', 'Algo diferente', 'Joyas de tu biblioteca', 'Sorpréndeme'];
const discovery = (index) =>
  albumsSection(`discovery-${index}`, DISCOVERY_TITLES[index % DISCOVERY_TITLES.length], () =>
    getAlbumList('random', SECTION_SIZE),
  );


/* ---------- Mixes por año, década, ánimo y región ---------- */

const MIX_SONGS = 80;

// Mixes de canciones al azar entre dos años (Navidrome filtra con fromYear / toYear)
const yearMixItem = (fromYear, toYear, title, description) => ({
  id: `years-${fromYear}-${toYear}`,
  title,
  description,
  loadSongs: () => getRandomSongs(MIX_SONGS, { fromYear, toYear }),
});

// Mezcla los géneros que coinciden con un ánimo o región: hasta 4, al azar, 50 canciones de cada uno
const genresMixItem = (entry, genreNames, kindLabel) => {
  const picked = shuffleArray(genreNames).slice(0, 4);
  return {
    id: `${kindLabel}-${entry.id}`,
    title: `Mix ${entry.label}`,
    description: `${entry.description} · ${picked.slice(0, 3).join(', ')}`,
    loadSongs: async () => {
      const lists = await Promise.all(picked.map((genre) => getSongsByGenre(genre, 50).catch(() => [])));
      return uniqueById(shuffleArray(lists.flat())).slice(0, 100);
    },
  };
};

// Sección de mixes a partir de un catálogo (MOODS o REGIONS): solo las entradas que la biblioteca puede llenar
const catalogMixes = (id, title, subtitle, catalog, kindLabel) => ({
  id,
  kind: 'mixes',
  load: async () => {
    const genreNames = (await loadGenres()).map((genre) => genre.value);
    const items = shuffleArray(catalog)
      .map((entry) => ({ entry, matches: matchGenreNames(genreNames, entry.keywords) }))
      .filter(({ matches }) => matches.length > 0)
      .slice(0, 5)
      .map(({ entry, matches }) => genresMixItem(entry, matches, kindLabel));
    return { title, subtitle, items };
  },
});


/* ---------- Recaps, momento, similares, covers, presentaciones y ánimo ---------- */

const songCards = (songs, size = SECTION_SIZE) => songs.slice(0, size).map(mapSongToCard);

// Canciones que cuadran con una expresión regular en su título (los resultados de búsqueda traen mucho ruido)
const titleMatchSection = (id, title, subtitle, queries, pattern) => ({
  id,
  kind: 'carousel',
  load: async () => {
    const lists = await Promise.all(queries.map((query) => searchSongs(query, 80).catch(() => [])));
    const songs = uniqueById(lists.flat()).filter((song) => pattern.test(song.title ?? '') || pattern.test(song.album ?? ''));
    return { title, subtitle, items: songCards(shuffleArray(songs)) };
  },
});

// "Similares a «X»": usa lo que Navidrome sabe de canciones parecidas; si no sabe nada, cae al mismo género
const similarTo = (index) => ({
  id: `similar-${index}`,
  kind: 'carousel',
  load: async () => {
    let base = (await loadShuffledTopSongs())[index];
    if (!base) [base] = await getRandomSongs(1);
    if (!base) return EMPTY;

    let songs = await getSimilarSongs(base.id, 40).catch(() => []);
    if (songs.length < 6 && songGenre(base)) {
      songs = await getSongsByGenre(songGenre(base), 60).catch(() => []);
    }
    return {
      title: `Similares a «${base.title}»`,
      subtitle: base.artist,
      items: songCards(shuffleArray(songs.filter((song) => song.id !== base.id))),
    };
  },
});

// "Para tu ánimo": canciones de los géneros que encajan con un estado de ánimo de la biblioteca
const moodSongs = (index) => ({
  id: `mood-songs-${index}`,
  kind: 'carousel',
  load: async () => {
    const genreNames = (await loadGenres()).map((genre) => genre.value);
    const moods = await loadShuffled('moods', MOODS);
    const candidates = moods
      .map((mood) => ({ mood, matches: matchGenreNames(genreNames, mood.keywords) }))
      .filter(({ matches }) => matches.length > 0);
    const pick = candidates[index];
    if (!pick) return EMPTY;

    const lists = await Promise.all(
      shuffleArray(pick.matches).slice(0, 3).map((genre) => getSongsByGenre(genre, 50).catch(() => [])),
    );
    return {
      title: `Para tu ánimo: ${pick.mood.label}`,
      subtitle: pick.mood.description,
      items: songCards(shuffleArray(uniqueById(lists.flat()))),
    };
  },
});

// Distancia entre dos horas del día (23 y 0 están a 1 hora)
const hourDistance = (first, second) => Math.min(Math.abs(first - second), 24 - Math.abs(first - second));


/* ---------- Videos musicales ---------- */
// Estas secciones recorren el catálogo de /MusicVideos (carpetas Artista / Álbum) y buscan en Navidrome solo las
// canciones de los videos elegidos. Sus tarjetas son anchas y muestran un fotograma del video.

const VIDEO_SECTION_SIZE = 12;
const videoSongCache = new Map();

const videoMode = () => readStoredSettings().videoMatching;

// Busca en Navidrome la canción de un video (por su título) y confirma que el emparejado la devuelve a ella
const resolveVideoSong = (index, entry) => {
  if (!videoSongCache.has(entry.url)) {
    videoSongCache.set(
      entry.url,
      searchSongs(entry.title, 25)
        .then((songs) => songs.find((song) => findVideo(index, song, videoMode())?.url === entry.url) ?? null)
        .catch(() => null),
    );
  }
  return videoSongCache.get(entry.url);
};

const videoCard = (song, entry) => ({
  ...mapSongToCard(song),
  tipo: 'video',
  portada: getSongCoverUrl(song, 640),
  video: entry,
  previewVideo: true,
});

const cardsFromEntries = async (index, entries) => {
  const songs = await Promise.all(entries.map((entry) => resolveVideoSong(index, entry)));
  return songs.map((song, position) => (song ? videoCard(song, entries[position]) : null)).filter(Boolean);
};

// Sección de videos: pickEntries(index) elige qué archivos del catálogo mostrar
const videoSection = (id, title, subtitle, pickEntries) => ({
  id,
  kind: 'carousel',
  load: async () => {
    const index = await getVideoIndex();
    if (!index || index.size === 0) return EMPTY;
    const items = await cardsFromEntries(index, pickEntries(index));
    return items.length > 0 ? { title, subtitle, items } : EMPTY;
  },
});

// Canciones de una lista que tienen video (sin peticiones extra: el emparejado es en memoria)
const withVideoSection = (id, title, subtitle, loadSongs, minimum = 3) => ({
  id,
  kind: 'carousel',
  load: async () => {
    const index = await getVideoIndex();
    if (!index || index.size === 0) return EMPTY;
    const pairs = (await loadSongs())
      .map((song) => ({ song, entry: findVideo(index, song, videoMode()) }))
      .filter(({ entry }) => entry)
      .slice(0, VIDEO_SECTION_SIZE);
    if (pairs.length < minimum) return EMPTY;
    return { title, subtitle, items: pairs.map(({ song, entry }) => videoCard(song, entry)) };
  },
});

/* ---------- Catálogo ---------- */

// Siempre primeras, en este orden
export const FIXED_FEED_SECTIONS = [
  {
    id: 'most-listened',
    kind: 'quickPicks',
    load: async () => {
      const top = await loadTopSongs();
      const hasHistory = top.length >= 8;
      const songs = hasHistory ? top.slice(0, 16) : await getRandomSongs(16);
      return {
        title: 'Más escuchado',
        subtitle: hasHistory
          ? 'Tus canciones más reproducidas'
          : 'Aún no hay historial: canciones al azar de tu biblioteca',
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
    id: 'recommended',
    kind: 'carousel',
    load: async () => {
      // Tres géneros al azar entre los 6 más escuchados: cada recarga recomienda cosas distintas
      const picks = shuffleArray((await loadTopGenreNames()).slice(0, 6)).slice(0, 3);
      const lists = await Promise.all(picks.map((genre) => getSongsByGenre(genre, 60).catch(() => [])));
      const songs = uniqueById(shuffleArray(lists.flat())).slice(0, SECTION_SIZE);
      return {
        title: 'Recomendados para ti',
        subtitle: picks.length > 0 ? `Basado en ${picks.join(', ')}` : undefined,
        items: songs.map(mapSongToCard),
      };
    },
  },
  albumsSection('newest', 'Nuevos lanzamientos', () => getAlbumList('newest', SECTION_SIZE)),
];

// El resto: se barajan en cada carga
export const DYNAMIC_FEED_SECTIONS = [
  {
    id: 'quick-picks',
    kind: 'quickPicks',
    load: async () => ({
      title: 'Selección rápida',
      subtitle: 'Canciones al azar de tu biblioteca',
      items: (await getRandomSongs(16)).map(mapSongToCard),
    }),
  },
  becauseYouListened(0),
  becauseYouListened(1),
  becauseYouListened(2),
  {
    id: 'mixes',
    kind: 'mixes',
    load: async () => {
      const [rankedGenres, top, starred] = await Promise.all([
        loadTopGenreNames(),
        loadTopSongs(),
        loadStarredSongs().catch(() => []),
      ]);
      const genres = await loadShuffledGenreNames(rankedGenres);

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
      shuffleArray(rankArtists(top).slice(0, 6))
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
  videoSection('new-videos', 'Nuevos videos', 'Los últimos que agregaste a tu colección', (index) =>
    [...index.entries].sort((a, b) => b.mtime - a.mtime).slice(0, VIDEO_SECTION_SIZE),
  ),
  withVideoSection('popular-videos', 'Videos populares', 'De lo que más escuchas', loadTopSongs),
  withVideoSection('favorite-videos', 'Tus favoritas con video', 'Canciones marcadas con corazón', loadStarredSongs),
  videoSection('random-videos', 'Videos al azar', 'Algo distinto de tu colección', (index) =>
    shuffleArray(index.entries).slice(0, VIDEO_SECTION_SIZE),
  ),
  {
    id: 'artist-videos',
    kind: 'carousel',
    load: async () => {
      const index = await getVideoIndex();
      if (!index || index.size === 0) return EMPTY;
      const byArtist = new Map();
      index.entries.forEach((entry) => byArtist.set(entry.artistKey, [...(byArtist.get(entry.artistKey) ?? []), entry]));
      const [artistEntries] = shuffleArray([...byArtist.values()].filter((list) => list.length >= 2));
      if (!artistEntries) return EMPTY;
      const items = await cardsFromEntries(index, artistEntries.slice(0, VIDEO_SECTION_SIZE));
      return items.length > 0 ? { title: `Videos de ${artistEntries[0].artist}`, subtitle: 'De tu colección', items } : EMPTY;
    },
  },
  {
    id: 'recap',
    kind: 'carousel',
    load: async () => {
      const week = historySince(7);
      if (week.length >= 3) {
        const minutes = Math.round(week.reduce((total, entry) => total + entry.d, 0) / 60);
        return {
          title: 'Tu recap de la semana',
          subtitle: `${week.length} reproducciones · ${minutes} min en los últimos 7 días`,
          items: songCards(rankHistorySongs(week)),
        };
      }
      // Sin historial de esta web: lo último que Navidrome sabe que escuchaste
      return { title: 'Tu recap reciente', subtitle: 'Lo último que escuchaste', items: songCards(await loadRecentlyPlayedSongs()) };
    },
  },
  {
    id: 'moment',
    kind: 'carousel',
    load: async () => {
      const month = rankHistorySongs(historySince(30));
      if (month.length >= 5) {
        return { title: 'Canciones del momento', subtitle: 'Lo que más suena en tu último mes', items: songCards(month) };
      }
      const recent = await loadRecentlyPlayedSongs();
      return { title: 'Canciones del momento', subtitle: 'Lo que escuchaste hace poco', items: songCards(recent) };
    },
  },
  {
    id: 'this-hour',
    kind: 'carousel',
    load: async () => {
      const hour = new Date().getHours();
      const matching = historySince(90).filter((entry) => hourDistance(new Date(entry.ts).getHours(), hour) <= 1);
      const ranked = rankHistorySongs(matching);
      if (ranked.length < 4) return EMPTY;
      return {
        title: 'Para esta hora del día',
        subtitle: `Lo que sueles escuchar cerca de las ${String(hour).padStart(2, '0')}:00`,
        items: songCards(ranked),
      };
    },
  },
  similarTo(0),
  similarTo(1),
  titleMatchSection('covers-remixes', 'Covers y remixes', 'Versiones distintas de tus canciones', ['remix', 'cover', 'version'], /\b(remix|remixed|cover|covers|version|versión|rework|bootleg|mashup)\b|mix\)/i),
  titleMatchSection('live-performances', 'Presentaciones en vivo', 'Conciertos, sesiones y versiones en directo', ['live', 'en vivo', 'unplugged'], /\b(live|en vivo|unplugged|concert|concierto|sessions?|mtv)\b/i),
  moodSongs(0),
  moodSongs(1),
  {
    id: 'year-mixes',
    kind: 'mixes',
    load: async () => {
      // Solo años que tienen música en la biblioteca; se sortean 5 distintos en cada recarga
      const years = (await loadYearCounts()).filter(([, count]) => count >= 2).map(([year]) => year);
      const items = shuffleArray(years)
        .slice(0, 5)
        .map((year) => yearMixItem(year, year, `Mix ${year}`, `Canciones al azar de ${year}`));
      return { title: 'Mixes aleatorios por año', subtitle: 'Un viaje distinto en cada recarga', items };
    },
  },
  {
    id: 'decade-mixes',
    kind: 'mixes',
    load: async () => {
      const decades = new Set((await loadYearCounts()).map(([year]) => Math.floor(year / 10) * 10));
      const items = shuffleArray([...decades])
        .slice(0, 5)
        .map((decade) => yearMixItem(decade, decade + 9, `Mix ${decadeLabel(decade)}`, `Lo que sonaba entre ${decade} y ${decade + 9}`));
      return { title: 'Mixes aleatorios por década', subtitle: 'Cada década, a tu manera', items };
    },
  },
  catalogMixes('mood-mixes', 'Mixes por estado de ánimo', 'Según el género de tu música', MOODS, 'mood'),
  catalogMixes('region-mixes', 'Mixes por región del mundo', 'Ritmos de distintos lugares', REGIONS, 'region'),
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
  genreSpotlight(1),
  genreSpotlight(2),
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
      const known = counts.size > 0 ? [...counts.keys()] : [1970, 1980, 1990, 2000, 2010];
      const decade = (await loadShuffledDecades(known))[0];
      const albums = await getAlbumList('byYear', SECTION_SIZE, 0, { fromYear: decade, toYear: decade + 9 });
      return { title: `Música de los ${decade}`, items: albums.map(mapAlbumToCard) };
    },
  },
  {
    id: 'playlists',
    kind: 'carousel',
    load: async () => ({
      title: 'Tus listas de reproducción',
      items: shuffleArray(await getPlaylists()).map(mapPlaylistToCard),
    }),
  },
  albumsSection('recent', 'Escuchado recientemente', async () => (await loadRecentAlbums()).slice(0, 12)),
  discovery(0),
  discovery(1),
  discovery(2),
  discovery(3),
];

export const FEED_SECTION_BY_ID = Object.fromEntries(
  [...FIXED_FEED_SECTIONS, ...DYNAMIC_FEED_SECTIONS].map((section) => [section.id, section]),
);

// Orden (barajado) de las secciones dinámicas. Es una consulta más: se guarda en caché y se
// vuelve a sortear al pulsar Recargar, igual que los datos de cada sección.
export const loadFeedOrder = async () => shuffleArray(DYNAMIC_FEED_SECTIONS.map((section) => section.id));

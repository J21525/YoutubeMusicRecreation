// Cálculo de estadísticas a partir de una lista de "reproducciones". Cada elemento es una canción con su
// contador: { id, title, artist, artistId, album, albumId, genre, year, duration, count, timestamp? }.
// Sirve igual para los datos de Navidrome (count = veces escuchada) y para el historial de la web (count = 1).

const topEntries = (map, limit) =>
  [...map.values()].sort((a, b) => b.plays - a.plays || b.seconds - a.seconds).slice(0, limit);

const add = (map, key, base, plays, seconds) => {
  if (!key) return;
  const entry = map.get(key) ?? { ...base, plays: 0, seconds: 0 };
  entry.plays += plays;
  entry.seconds += seconds;
  map.set(key, entry);
};

export const summarizePlays = (plays, limit = 10) => {
  const songs = new Map();
  const artists = new Map();
  const albums = new Map();
  const genres = new Map();
  const decades = new Map();
  let totalPlays = 0;
  let totalSeconds = 0;

  plays.forEach((play) => {
    const count = play.count ?? 1;
    const seconds = count * (play.duration ?? 0);
    totalPlays += count;
    totalSeconds += seconds;

    add(songs, play.id, { id: play.id, title: play.title, artist: play.artist, artistId: play.artistId, albumId: play.albumId, album: play.album }, count, seconds);
    add(artists, play.artistId ?? play.artist, { id: play.artistId, name: play.artist }, count, seconds);
    add(albums, play.albumId, { id: play.albumId, name: play.album, artist: play.artist }, count, seconds);
    add(genres, play.genre, { name: play.genre }, count, seconds);
    if (play.year) {
      const decade = Math.floor(play.year / 10) * 10;
      add(decades, decade, { decade }, count, seconds);
    }
  });

  return {
    totalPlays,
    minutes: Math.round(totalSeconds / 60),
    uniqueSongs: songs.size,
    uniqueArtists: artists.size,
    topSongs: topEntries(songs, limit),
    topArtists: topEntries(artists, limit),
    topAlbums: topEntries(albums, limit),
    topGenres: topEntries(genres, limit),
    topDecades: topEntries(decades, limit),
  };
};

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Patrones de horario (solo con anotaciones que tienen fecha): día de la semana y hora más activos
export const summarizeHabits = (plays) => {
  const timed = plays.filter((play) => play.timestamp);
  if (timed.length === 0) return null;

  const byWeekday = Array(7).fill(0);
  const byHour = Array(24).fill(0);
  const days = new Set();
  timed.forEach((play) => {
    const date = new Date(play.timestamp);
    byWeekday[date.getDay()] += 1;
    byHour[date.getHours()] += 1;
    days.add(date.toDateString());
  });

  const topWeekday = byWeekday.indexOf(Math.max(...byWeekday));
  const topHour = byHour.indexOf(Math.max(...byHour));
  return { byWeekday, byHour, topWeekdayName: WEEKDAYS[topWeekday], topHour, activeDays: days.size };
};

// Un "perfil de oyente" divertido según la hora en que más escucha
export const listenerPersonality = (topHour) => {
  if (topHour >= 5 && topHour < 9) return { name: 'Madrugador', text: 'Tu música empieza antes que el sol.' };
  if (topHour >= 9 && topHour < 13) return { name: 'Oyente de mañana', text: 'Tus mañanas tienen banda sonora.' };
  if (topHour >= 13 && topHour < 18) return { name: 'Oyente de tarde', text: 'La tarde es tu momento musical.' };
  if (topHour >= 18 && topHour < 23) return { name: 'Oyente nocturno', text: 'Cuando cae la noche, subes el volumen.' };
  return { name: 'Noctámbulo', text: 'La madrugada es tuya y de tus canciones.' };
};

export const formatDuration = (minutes) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours >= 48 ? `${(minutes / 1440).toFixed(1)} días` : `${hours} h ${minutes % 60} min`;
};

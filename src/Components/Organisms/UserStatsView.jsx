import AtomoTexto from '../Atoms/generalText.jsx';
import StatCard from '../Molecules/StatCard.jsx';
import BarList from '../Molecules/BarList.jsx';
import RankedList from '../Molecules/RankedList.jsx';
import StatsSkeleton from '../Molecules/StatsSkeleton.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { loadUserStats } from '../../services/statsService.js';
import { getCoverArtUrl } from '../../services/navidromeClient.js';
import { decadeLabel } from '../../config/mixCatalog.js';
import { formatDuration } from '../../utils/statsAggregation.js';
import '../Organisms/StatsView.css';

const number = (value) => value.toLocaleString('es');

// Estadísticas de la cuenta actual: lo que Navidrome ha contado para este usuario
function UserStatsView() {
  const { data: stats, isLoading, error } = useRemoteData(loadUserStats, null);

  if (isLoading) return <StatsSkeleton />;
  if (error || !stats) return <AtomoTexto texto="No se pudieron cargar tus estadísticas." />;
  if (stats.totalPlays === 0) {
    return <AtomoTexto texto="Todavía no hay reproducciones en tu cuenta. Escucha algo y vuelve a mirar." />;
  }

  return (
    <div className="stats-view">
      <div className="stats-grid">
        <StatCard label="Reproducciones" value={number(stats.totalPlays)} />
        <StatCard label="Tiempo escuchado" value={formatDuration(stats.minutes)} hint="Estimado: reproducciones × duración" />
        <StatCard label="Canciones distintas" value={number(stats.uniqueSongs)} />
        <StatCard label="Artistas distintos" value={number(stats.uniqueArtists)} />
        <StatCard label="Favoritas" value={number(stats.starredCount)} />
        <StatCard label="Listas de reproducción" value={number(stats.playlistCount)} />
      </div>

      <div className="stats-columns">
        <section className="stats-panel">
          <AtomoTexto texto="Canciones más escuchadas" tipo="cancion" />
          <RankedList
            items={stats.topSongs.map((song) => ({
              key: song.id,
              title: song.title,
              subtitle: song.artist,
              cover: getCoverArtUrl(`al-${song.albumId}`, 100),
              valueLabel: `${number(song.plays)} veces`,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Artistas más escuchados" tipo="cancion" />
          <RankedList
            items={stats.topArtists.map((artist) => ({
              key: artist.id ?? artist.name,
              title: artist.name,
              cover: artist.id ? getCoverArtUrl(`ar-${artist.id}`, 100) : '',
              to: artist.id ? `/artist/${artist.id}` : undefined,
              round: true,
              valueLabel: `${number(artist.plays)} veces`,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Álbumes más escuchados" tipo="cancion" />
          <RankedList
            items={stats.topAlbums.map((album) => ({
              key: album.id,
              title: album.name,
              subtitle: album.artist,
              cover: getCoverArtUrl(`al-${album.id}`, 100),
              to: `/album/${album.id}`,
              valueLabel: `${number(album.plays)} veces`,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Géneros que más escuchas" tipo="cancion" />
          <BarList
            items={stats.topGenres.map((genre) => ({
              key: genre.name,
              label: genre.name,
              value: genre.plays,
              valueLabel: `${number(genre.plays)} · ${formatDuration(Math.round(genre.seconds / 60))}`,
              to: `/genre/${encodeURIComponent(genre.name)}`,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Épocas que más escuchas" tipo="cancion" />
          <BarList
            items={stats.topDecades.map((entry) => ({
              key: entry.decade,
              label: decadeLabel(entry.decade),
              value: entry.plays,
            }))}
          />
        </section>
      </div>

      <p className="stats-note">
        Los datos salen del contador de Navidrome para tu cuenta. Esta web además anota cada reproducción
        desde que la usas con estas estadísticas ({number(stats.trackedPlays)} anotadas en este dispositivo),
        y eso permite crear el Wrapped por fechas.
      </p>
    </div>
  );
}

export default UserStatsView;

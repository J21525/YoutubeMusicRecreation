import AtomoTexto from '../Atoms/generalText.jsx';
import StatCard from '../Molecules/StatCard.jsx';
import BarList from '../Molecules/BarList.jsx';
import StatsSkeleton from '../Molecules/StatsSkeleton.jsx';
import VideoSyncPanel from './VideoSyncPanel.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { loadLibraryStats } from '../../services/statsService.js';
import { decadeLabel } from '../../config/mixCatalog.js';
import { formatDuration } from '../../utils/statsAggregation.js';
import '../Organisms/StatsView.css';

const number = (value) => value.toLocaleString('es');

// Estadísticas de toda la biblioteca de Navidrome (no dependen del usuario)
function LibraryStatsView() {
  const { data: stats, isLoading, error } = useRemoteData(loadLibraryStats, null);

  if (isLoading) return <StatsSkeleton />;
  if (error || !stats) return <AtomoTexto texto="No se pudieron cargar las estadísticas de la biblioteca." />;

  const years = stats.oldestYear ? `${stats.oldestYear} – ${stats.newestYear}` : '—';

  return (
    <div className="stats-view">
      <div className="stats-grid">
        <StatCard label="Canciones" value={number(stats.totalSongs)} />
        <StatCard label="Álbumes" value={number(stats.totalAlbums)} />
        <StatCard label="Artistas" value={number(stats.totalArtists)} />
        <StatCard label="Géneros" value={number(stats.totalGenres)} />
        <StatCard label="Duración total" value={formatDuration(stats.totalMinutes)} />
        <StatCard label="Años de la música" value={years} />
      </div>

      <div className="stats-columns">
        <section className="stats-panel">
          <AtomoTexto texto="Géneros con más canciones" tipo="cancion" />
          <BarList
            items={stats.topGenres.map((genre) => ({
              key: genre.name,
              label: genre.name,
              value: genre.songs,
              valueLabel: `${number(genre.songs)} canciones`,
              to: `/genre/${encodeURIComponent(genre.name)}`,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Artistas con más canciones" tipo="cancion" />
          <BarList
            items={stats.topArtists.map((artist) => ({
              key: artist.id ?? artist.name,
              label: artist.name,
              value: artist.songs,
              valueLabel: `${number(artist.songs)} canciones · ${artist.albums} álb.`,
              to: artist.id ? `/artist/${artist.id}` : undefined,
            }))}
          />
        </section>

        <section className="stats-panel">
          <AtomoTexto texto="Canciones por década" tipo="cancion" />
          <BarList
            items={stats.decades.map((entry) => ({
              key: entry.decade,
              label: decadeLabel(entry.decade),
              value: entry.songs,
              valueLabel: `${number(entry.songs)} canciones`,
            }))}
          />
        </section>
      </div>

      <VideoSyncPanel />
    </div>
  );
}

export default LibraryStatsView;

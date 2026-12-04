import { useState } from 'react';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import ActivityList from '../Components/Molecules/ActivityList.jsx';
import SegmentedControl from '../Components/Molecules/SegmentedControl.jsx';
import StatCard from '../Components/Molecules/StatCard.jsx';
import StatsSkeleton from '../Components/Molecules/StatsSkeleton.jsx';
import { usePlayer } from '../hooks/usePlayer.js';
import { useRemoteData } from '../hooks/useRemoteData.js';
import { loadActivity } from '../services/activityService.js';
import { getCoverArtUrl } from '../services/navidromeClient.js';
import { mapSongToTrack } from '../utils/mappers.js';
import '../Components/Organisms/StatsView.css';

const TABS = [
  { value: 'songs', label: 'Canciones' },
  { value: 'artists', label: 'Artistas' },
  { value: 'playlists', label: 'Listas' },
];

// Biblioteca: tu actividad reciente, por canciones, artistas y listas de reproducción
function LibraryPage() {
  const [tab, setTab] = useState('songs');
  const { playQueue } = usePlayer();
  const { data, isLoading, error } = useRemoteData(loadActivity, null);

  if (isLoading) {
    return (
      <section>
        <div className="page-title">
          <AtomoTexto texto="Biblioteca" tipo="seccion" />
        </div>
        <StatsSkeleton />
      </section>
    );
  }

  const songItems = (data?.songs ?? []).map((item, index, all) => ({
    key: item.song.id,
    ts: item.ts,
    title: item.song.title,
    subtitle: `${item.song.artist} · ${item.song.album}`,
    cover: getCoverArtUrl(`al-${item.song.albumId}`, 100),
    meta: item.plays > 1 ? `${item.plays} veces` : undefined,
    onPlay: () => playQueue(all.map((entry) => mapSongToTrack(entry.song)), index),
  }));

  const artistItems = (data?.artists ?? []).map((artist) => ({
    key: artist.id ?? artist.name,
    ts: artist.ts,
    title: artist.name,
    subtitle: `${artist.songs} ${artist.songs === 1 ? 'canción' : 'canciones'} recientes`,
    cover: artist.id ? getCoverArtUrl(`ar-${artist.id}`, 100) : '',
    round: true,
    to: artist.id ? `/artist/${artist.id}` : undefined,
    meta: `${artist.plays} reproducciones`,
  }));

  const playlistItems = (data?.playlists ?? []).map((playlist) => ({
    key: playlist.id,
    ts: playlist.ts,
    title: playlist.name || 'Lista de reproducción',
    cover: getCoverArtUrl(`pl-${playlist.id}`, 100),
    to: `/playlist/${playlist.id}`,
    meta: `${playlist.plays} ${playlist.plays === 1 ? 'vez' : 'veces'}`,
  }));

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Biblioteca" tipo="seccion" />
        <AtomoTexto texto="Tu actividad reciente: lo último que escuchaste y de dónde viene." />
      </div>

      {error || !data ? (
        <AtomoTexto texto="No se pudo cargar tu actividad." />
      ) : (
        <div className="stats-view">
          <div className="stats-grid">
            <StatCard label="Reproducciones hoy" value={data.counts.today} />
            <StatCard label="Últimos 7 días" value={data.counts.week} />
            <StatCard label="Últimos 30 días" value={data.counts.month} hint="Anotadas por esta web" />
          </div>

          <SegmentedControl etiqueta="Tipo de actividad" options={TABS} value={tab} onChange={setTab} />

          {tab === 'songs' && <ActivityList items={songItems} emptyText="Aún no hay canciones escuchadas." />}
          {tab === 'artists' && <ActivityList items={artistItems} emptyText="Aún no hay artistas escuchados." />}
          {tab === 'playlists' && (
            <ActivityList
              items={playlistItems}
              emptyText="Reproduce una lista de reproducción desde esta web y aparecerá aquí."
            />
          )}
        </div>
      )}
    </section>
  );
}

export default LibraryPage;

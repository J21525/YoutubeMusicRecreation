import { useEffect, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import AtomoSkeleton from '../Atoms/generalSkeleton.jsx';
import BarList from '../Molecules/BarList.jsx';
import RankedList from '../Molecules/RankedList.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useAuth } from '../../hooks/useAuth.js';
import { loadWrappedPlays } from '../../services/statsService.js';
import { getCoverArtUrl } from '../../services/navidromeClient.js';
import { decadeLabel } from '../../config/mixCatalog.js';
import {
  formatDuration,
  listenerPersonality,
  summarizeHabits,
  summarizePlays,
} from '../../utils/statsAggregation.js';
import '../Organisms/WrappedStory.css';

const number = (value) => value.toLocaleString('es');

// Construye las diapositivas a partir de las reproducciones del lapso
const buildSlides = ({ summary, habits, name, periodLabel }) => {
  const [topSong] = summary.topSongs;
  const [topArtist] = summary.topArtists;
  const [topGenre] = summary.topGenres;
  const [topDecade] = summary.topDecades;

  const slides = [
    {
      id: 'intro',
      hue: 280,
      content: (
        <>
          <span className="wrapped-kicker">Tu Wrapped</span>
          <h2 className="wrapped-big">{name}</h2>
          <p className="wrapped-text">Así sonó {periodLabel}.</p>
        </>
      ),
    },
    {
      id: 'numbers',
      hue: 200,
      content: (
        <>
          <span className="wrapped-kicker">Tus números</span>
          <p className="wrapped-huge">{number(summary.minutes)}</p>
          <p className="wrapped-text">minutos de música ({formatDuration(summary.minutes)})</p>
          <ul className="wrapped-facts">
            <li><strong>{number(summary.totalPlays)}</strong> reproducciones</li>
            <li><strong>{number(summary.uniqueSongs)}</strong> canciones distintas</li>
            <li><strong>{number(summary.uniqueArtists)}</strong> artistas distintos</li>
          </ul>
        </>
      ),
    },
    {
      id: 'songs',
      hue: 330,
      content: (
        <>
          <span className="wrapped-kicker">Tu canción del periodo</span>
          {topSong && (
            <div className="wrapped-hero">
              <AtomoLazyImage className="wrapped-cover" src={getCoverArtUrl(`al-${topSong.albumId}`, 400)} />
              <h2 className="wrapped-big small">{topSong.title}</h2>
              <p className="wrapped-text">{topSong.artist} · {number(topSong.plays)} veces</p>
            </div>
          )}
          <RankedList
            items={summary.topSongs.slice(0, 5).map((song) => ({
              key: song.id,
              title: song.title,
              subtitle: song.artist,
              cover: getCoverArtUrl(`al-${song.albumId}`, 100),
              valueLabel: `${number(song.plays)}`,
            }))}
          />
        </>
      ),
    },
    {
      id: 'artists',
      hue: 20,
      content: (
        <>
          <span className="wrapped-kicker">Tus artistas</span>
          {topArtist && (
            <div className="wrapped-hero">
              {topArtist.id && (
                <AtomoLazyImage className="wrapped-cover round" src={getCoverArtUrl(`ar-${topArtist.id}`, 400)} />
              )}
              <h2 className="wrapped-big small">{topArtist.name}</h2>
              <p className="wrapped-text">Tu artista número 1 · {number(topArtist.plays)} reproducciones</p>
            </div>
          )}
          <RankedList
            items={summary.topArtists.slice(0, 5).map((artist) => ({
              key: artist.id ?? artist.name,
              title: artist.name,
              cover: artist.id ? getCoverArtUrl(`ar-${artist.id}`, 100) : '',
              round: true,
              valueLabel: `${number(artist.plays)}`,
            }))}
          />
        </>
      ),
    },
    {
      id: 'genres',
      hue: 140,
      content: (
        <>
          <span className="wrapped-kicker">Tus géneros</span>
          {topGenre ? (
            <>
              <h2 className="wrapped-big">{topGenre.name}</h2>
              <p className="wrapped-text">
                Fue tu género favorito{topDecade ? `, y los ${decadeLabel(topDecade.decade).toLowerCase()} tu época preferida` : ''}.
              </p>
              <BarList
                items={summary.topGenres.slice(0, 5).map((genre) => ({
                  key: genre.name,
                  label: genre.name,
                  value: genre.plays,
                }))}
              />
            </>
          ) : (
            <p className="wrapped-text">Tus canciones no tienen género registrado.</p>
          )}
        </>
      ),
    },
  ];

  if (habits) {
    const personality = listenerPersonality(habits.topHour);
    slides.push({
      id: 'habits',
      hue: 240,
      content: (
        <>
          <span className="wrapped-kicker">Tus hábitos</span>
          <h2 className="wrapped-big">{personality.name}</h2>
          <p className="wrapped-text">{personality.text}</p>
          <ul className="wrapped-facts">
            <li>Escuchaste música <strong>{habits.activeDays}</strong> días distintos</li>
            <li>Tu día favorito: <strong>{habits.topWeekdayName}</strong></li>
            <li>Tu hora estrella: <strong>{String(habits.topHour).padStart(2, '0')}:00</strong></li>
          </ul>
        </>
      ),
    });
  }

  slides.push({
    id: 'summary',
    hue: 300,
    content: (
      <>
        <span className="wrapped-kicker">Resumen</span>
        <div className="wrapped-summary">
          <p><strong>{number(summary.minutes)}</strong> minutos · <strong>{number(summary.totalPlays)}</strong> reproducciones</p>
          {topSong && <p>Canción: <strong>{topSong.title}</strong> — {topSong.artist}</p>}
          {topArtist && <p>Artista: <strong>{topArtist.name}</strong></p>}
          {topGenre && <p>Género: <strong>{topGenre.name}</strong></p>}
        </div>
      </>
    ),
  });

  return slides;
};

const buildSummaryText = ({ summary, periodLabel, name }) =>
  [
    `Wrapped de ${name} — ${periodLabel}`,
    `${number(summary.minutes)} minutos · ${number(summary.totalPlays)} reproducciones`,
    summary.topSongs[0] && `Canción: ${summary.topSongs[0].title} — ${summary.topSongs[0].artist}`,
    summary.topArtists[0] && `Artista: ${summary.topArtists[0].name}`,
    summary.topGenres[0] && `Género: ${summary.topGenres[0].name}`,
  ]
    .filter(Boolean)
    .join('\n');

// Presentación a pantalla completa, diapositiva por diapositiva (flechas, clic o botones)
function WrappedStory({ period, onClose }) {
  const { activeProfile } = useAuth();
  const { data, isLoading, error } = useRemoteData(loadWrappedPlays, { from: period.from, to: period.to });
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const summary = data ? summarizePlays(data.plays, 10) : null;
  // Los horarios solo son fiables con el historial de la web; la fecha de Navidrome es solo la última escucha
  const habits = data?.source === 'history' ? summarizeHabits(data.plays) : null;
  const name = activeProfile?.displayName ?? 'Tú';
  const slides = summary && summary.totalPlays > 0 ? buildSlides({ summary, habits, name, periodLabel: period.label }) : [];

  const lastIndex = Math.max(0, slides.length - 1);
  const go = (next) => setIndex((current) => Math.min(lastIndex, Math.max(0, current + next)));

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setIndex((current) => Math.min(lastIndex, current + 1));
      if (event.key === 'ArrowLeft') setIndex((current) => Math.max(0, current - 1));
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, lastIndex]);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText({ summary, periodLabel: period.label, name }));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const slide = slides[index];
  let body;
  if (isLoading) {
    body = (
      <div className="wrapped-loading" role="status" aria-label="Preparando tu Wrapped">
        <AtomoSkeleton width={140} height={16} />
        <AtomoSkeleton forma="block" width={220} height={90} />
        <AtomoSkeleton forma="block" width="80%" height={120} />
      </div>
    );
  } else if (error) {
    body = <p className="wrapped-text">No se pudo crear el Wrapped. Inténtalo de nuevo.</p>;
  } else if (!slide) {
    body = (
      <>
        <h2 className="wrapped-big small">Sin reproducciones en este lapso</h2>
        <p className="wrapped-text">
          La web empieza a anotar tus reproducciones cuando las escuchas aquí. Prueba con un lapso más amplio o
          escucha música y vuelve más tarde.
        </p>
      </>
    );
  } else {
    body = slide.content;
  }

  return (
    <div className="wrapped-overlay" style={{ '--wrapped-hue': slide?.hue ?? 260 }} role="dialog" aria-modal="true" aria-label="Wrapped">
      <div className="wrapped-top">
        <div className="wrapped-dots" aria-hidden="true">
          {slides.map((item, dotIndex) => (
            <span key={item.id} className={`wrapped-dot${dotIndex <= index ? ' is-done' : ''}`} />
          ))}
        </div>
        <AtomoIconButton icono="close" etiqueta="Cerrar Wrapped" onClick={onClose} />
      </div>

      <div className="wrapped-stage" key={slide?.id ?? 'state'}>
        {body}
        {data?.source === 'navidrome' && slide && (
          <p className="wrapped-approx">
            Aproximado: se calculó con la última fecha de escucha que guarda Navidrome (cada canción cuenta una vez).
          </p>
        )}
      </div>

      <div className="wrapped-nav">
        <AtomoBoton texto="Anterior" onClick={() => go(-1)} disabled={index === 0 || slides.length === 0} />
        {index === lastIndex && slides.length > 0 ? (
          <>
            <AtomoBoton texto={copied ? 'Copiado' : 'Copiar resumen'} icono="check" onClick={copySummary} />
            <AtomoBoton texto="Cerrar" tipo="primario" onClick={onClose} />
          </>
        ) : (
          <AtomoBoton texto="Siguiente" tipo="primario" onClick={() => go(1)} disabled={slides.length === 0} />
        )}
      </div>
    </div>
  );
}

export default WrappedStory;

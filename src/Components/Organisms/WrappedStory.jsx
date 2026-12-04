import { useEffect, useRef, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import AtomoLazyImage from '../Atoms/generalLazyImage.jsx';
import AtomoSkeleton from '../Atoms/generalSkeleton.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useAuth } from '../../hooks/useAuth.js';
import { loadWrappedPlays } from '../../services/statsService.js';
import { getCoverArtUrl } from '../../services/navidromeClient.js';
import { decadeLabel } from '../../config/mixCatalog.js';
import { downloadWrappedImage } from '../../utils/wrappedImage.js';
import {
  formatDuration,
  listenerPersona,
  summarizeHabits,
  summarizePlays,
} from '../../utils/statsAggregation.js';
import '../Organisms/WrappedStory.css';

const SLIDE_SECONDS = 8;
const number = (value) => value.toLocaleString('es');
const WEEKDAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

// Número que "sube" hasta su valor, como en las historias de Spotify
function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 1400);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{number(shown)}</>;
}

// Lista que va apareciendo fila por fila
function Reveal({ items }) {
  return (
    <ol className="wrapped-reveal">
      {items.map((item, index) => (
        <li key={item.key} style={{ '--i': index }}>
          <span className="wrapped-reveal-position">{index + 1}</span>
          <AtomoLazyImage className={`wrapped-reveal-cover${item.round ? ' round' : ''}`} src={item.cover} />
          <span className="wrapped-reveal-text">
            <strong>{item.title}</strong>
            {item.subtitle && <small>{item.subtitle}</small>}
          </span>
          <span className="wrapped-reveal-value">{item.value}</span>
        </li>
      ))}
    </ol>
  );
}

// Diapositivas a partir de las reproducciones del lapso
const buildSlides = ({ summary, habits, persona, name, periodLabel, onDownload, onCopy, copied }) => {
  const [topSong] = summary.topSongs;
  const [topArtist] = summary.topArtists;
  const [topGenre] = summary.topGenres;
  const [topDecade] = summary.topDecades;
  const movies = Math.max(1, Math.round(summary.minutes / 110));
  const artistShare = topArtist && summary.minutes ? Math.round((topArtist.seconds / 60 / summary.minutes) * 100) : 0;
  const maxGenre = Math.max(...summary.topGenres.slice(0, 5).map((genre) => genre.plays), 1);

  const slides = [
    {
      id: 'intro',
      hue: 285,
      render: () => (
        <>
          <span className="wrapped-kicker">{name}</span>
          <h2 className="wrapped-title">Tu {periodLabel}<br />en música</h2>
          <p className="wrapped-text">Prepárate para ver cómo sonó.</p>
        </>
      ),
    },
    {
      id: 'minutes',
      hue: 200,
      render: () => (
        <>
          <p className="wrapped-text">Escuchaste</p>
          <p className="wrapped-huge"><CountUp value={summary.minutes} /></p>
          <p className="wrapped-title small">minutos de música</p>
          <p className="wrapped-text">
            {formatDuration(summary.minutes)}: como ver {number(movies)} {movies === 1 ? 'película' : 'películas'} seguidas.
          </p>
          <p className="wrapped-chip">{number(summary.totalPlays)} reproducciones · {number(summary.uniqueSongs)} canciones distintas</p>
        </>
      ),
    },
  ];

  if (topArtist) {
    slides.push({
      id: 'top-artist',
      hue: 15,
      render: () => (
        <>
          <p className="wrapped-text">Tu artista número 1 fue</p>
          {topArtist.id && <AtomoLazyImage className="wrapped-hero-cover round" src={getCoverArtUrl(`ar-${topArtist.id}`, 500)} />}
          <h2 className="wrapped-title">{topArtist.name}</h2>
          <p className="wrapped-text">
            {number(topArtist.plays)} reproducciones{artistShare > 0 ? ` · ${artistShare}% de tu tiempo` : ''}
          </p>
        </>
      ),
    });
    slides.push({
      id: 'artists',
      hue: 340,
      render: () => (
        <>
          <h2 className="wrapped-title small">Tus artistas más escuchados</h2>
          <Reveal
            items={summary.topArtists.slice(0, 5).map((artist) => ({
              key: artist.id ?? artist.name,
              title: artist.name,
              cover: artist.id ? getCoverArtUrl(`ar-${artist.id}`, 100) : '',
              round: true,
              value: number(artist.plays),
            }))}
          />
        </>
      ),
    });
  }

  if (topSong) {
    slides.push({
      id: 'top-song',
      hue: 150,
      render: () => (
        <>
          <p className="wrapped-text">Tu canción del periodo</p>
          <AtomoLazyImage className="wrapped-hero-cover" src={getCoverArtUrl(`al-${topSong.albumId}`, 500)} />
          <h2 className="wrapped-title small">{topSong.title}</h2>
          <p className="wrapped-text">{topSong.artist} · {number(topSong.plays)} veces</p>
        </>
      ),
    });
    slides.push({
      id: 'songs',
      hue: 255,
      render: () => (
        <>
          <h2 className="wrapped-title small">Tus canciones favoritas</h2>
          <Reveal
            items={summary.topSongs.slice(0, 5).map((song) => ({
              key: song.id,
              title: song.title,
              subtitle: song.artist,
              cover: getCoverArtUrl(`al-${song.albumId}`, 100),
              value: number(song.plays),
            }))}
          />
        </>
      ),
    });
  }

  if (topGenre) {
    slides.push({
      id: 'genres',
      hue: 45,
      render: () => (
        <>
          <p className="wrapped-text">Tu género favorito</p>
          <h2 className="wrapped-title">{topGenre.name}</h2>
          <div className="wrapped-bubbles">
            {summary.topGenres.slice(0, 5).map((genre, index) => (
              <span
                key={genre.name}
                className="wrapped-bubble"
                style={{ '--size': `${72 + 96 * (genre.plays / maxGenre)}px`, '--i': index }}
              >
                {genre.name}
              </span>
            ))}
          </div>
          {topDecade && <p className="wrapped-text">Y tu época preferida: {decadeLabel(topDecade.decade)}.</p>}
        </>
      ),
    });
  }

  slides.push({
    id: 'persona',
    hue: 300,
    render: () => (
      <>
        <p className="wrapped-text">Tu personalidad de oyente</p>
        <p className="wrapped-emoji">{persona.emoji}</p>
        <h2 className="wrapped-title">{persona.name}</h2>
        <p className="wrapped-text">{persona.text}</p>
      </>
    ),
  });

  if (habits) {
    const maxDay = Math.max(...habits.byWeekday, 1);
    slides.push({
      id: 'habits',
      hue: 225,
      render: () => (
        <>
          <p className="wrapped-text">Escuchaste música durante</p>
          <p className="wrapped-huge"><CountUp value={habits.activeDays} /></p>
          <p className="wrapped-title small">días distintos</p>
          <div className="wrapped-weekdays" aria-label="Reproducciones por día de la semana">
            {habits.byWeekday.map((count, day) => (
              <div key={WEEKDAY_LABELS[day] + day} className="wrapped-weekday">
                <span className="wrapped-weekday-bar" style={{ '--h': `${Math.max(6, (count / maxDay) * 100)}%`, '--i': day }} />
                <span>{WEEKDAY_LABELS[day]}</span>
              </div>
            ))}
          </div>
          <p className="wrapped-text">
            Tu día favorito: {habits.topWeekdayName} · tu hora estrella: {String(habits.topHour).padStart(2, '0')}:00
          </p>
        </>
      ),
    });
  }

  slides.push({
    id: 'summary',
    hue: 320,
    isLast: true,
    render: () => (
      <>
        <h2 className="wrapped-title small">Tu resumen</h2>
        <div className="wrapped-summary">
          <p><strong>{number(summary.minutes)}</strong> minutos · <strong>{number(summary.totalPlays)}</strong> reproducciones</p>
          {topArtist && <p>Artista: <strong>{topArtist.name}</strong></p>}
          {topSong && <p>Canción: <strong>{topSong.title}</strong></p>}
          {topGenre && <p>Género: <strong>{topGenre.name}</strong></p>}
          <p>{persona.emoji} <strong>{persona.name}</strong></p>
        </div>
        <div className="wrapped-actions">
          <AtomoBoton texto="Descargar imagen" tipo="primario" onClick={onDownload} />
          <AtomoBoton texto={copied ? 'Copiado' : 'Copiar texto'} onClick={onCopy} />
        </div>
      </>
    ),
  });

  return slides;
};

const SOURCE_NOTES = {
  'navidrome-approx': 'Aproximado: se calculó con la última fecha de escucha que guarda Navidrome (cada canción cuenta una vez).',
  navidrome: 'Datos de tu usuario de Navidrome.',
  page: 'Datos del historial de esta página.',
};

// Presentación tipo "historias" (como Spotify Wrapped o YouTube Recap): tarjeta vertical, barras de progreso que
// avanzan solas, toque a la izquierda/derecha para moverse, mantener pulsado para pausar.
function WrappedStory({ period, onClose }) {
  const { activeProfile } = useAuth();
  const { data, isLoading, error } = useRemoteData(loadWrappedPlays, {
    from: period.from,
    to: period.to,
    source: period.source,
    isAll: period.isAll,
  });
  const [index, setIndex] = useState(0);
  const [isHeld, setIsHeld] = useState(false);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 de la diapositiva actual
  const progressRef = useRef(0);
  const holdTimerRef = useRef(null);

  const name = activeProfile?.displayName ?? 'Tú';
  const summary = data ? summarizePlays(data.plays, 10) : null;
  // Los horarios solo son fiables con el historial de la web
  const habits = data?.source === 'page' ? summarizeHabits(data.plays) : null;
  const persona = summary ? listenerPersona(summary, habits) : null;
  const periodLabel = period.label;

  const summaryText = summary
    ? [
        `Wrapped de ${name} — ${periodLabel}`,
        `${number(summary.minutes)} minutos · ${number(summary.totalPlays)} reproducciones`,
        summary.topArtists[0] && `Artista: ${summary.topArtists[0].name}`,
        summary.topSongs[0] && `Canción: ${summary.topSongs[0].title} — ${summary.topSongs[0].artist}`,
        summary.topGenres[0] && `Género: ${summary.topGenres[0].name}`,
        persona && `${persona.emoji} ${persona.name}`,
      ].filter(Boolean).join('\n')
    : '';

  const slides = summary && summary.totalPlays > 0
    ? buildSlides({
        summary, habits, persona, name, periodLabel, copied,
        onDownload: () => downloadWrappedImage({ name, periodLabel, summary, persona }),
        onCopy: async () => {
          try {
            await navigator.clipboard.writeText(summaryText);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        },
      })
    : [];

  const lastIndex = Math.max(0, slides.length - 1);
  const goTo = (next) => {
    progressRef.current = 0;
    setProgress(0);
    setIndex(Math.min(lastIndex, Math.max(0, next)));
  };

  // Avance automático con un temporizador propio. NO usa animaciones CSS: la regla de "movimiento reducido"
  // (del sistema o de la configuración) las acorta a casi 0 ms y haría pasar todas las diapositivas al instante.
  const slideCount = slides.length;
  const isOnLastSlide = index >= lastIndex;
  useEffect(() => {
    if (isHeld || slideCount === 0 || isOnLastSlide) return undefined;
    let frame;
    let previous = performance.now();
    const tick = (now) => {
      // Si la pestaña estuvo oculta, el salto de tiempo no cuenta (evita adelantar de golpe)
      const elapsed = Math.min(now - previous, 250);
      previous = now;
      progressRef.current += elapsed / (SLIDE_SECONDS * 1000);
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        setProgress(0);
        setIndex((current) => Math.min(lastIndex, current + 1));
      } else {
        // Se redibuja solo cuando cambia ~1 %, no en cada fotograma
        setProgress((current) => (progressRef.current - current > 0.01 ? progressRef.current : current));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isHeld, slideCount, isOnLastSlide, index, lastIndex]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setIndex((current) => Math.min(lastIndex, current + 1));
      if (event.key === 'ArrowLeft') setIndex((current) => Math.max(0, current - 1));
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, lastIndex]);

  // Pausa al mantener pulsado; un toque corto cambia de diapositiva
  const pressStart = useRef(0);
  const handlePointerDown = () => {
    pressStart.current = Date.now();
    holdTimerRef.current = setTimeout(() => setIsHeld(true), 220);
  };
  const handlePointerUp = (event) => {
    clearTimeout(holdTimerRef.current);
    setIsHeld(false);
    if (Date.now() - pressStart.current >= 220) return; // fue una pausa, no un toque
    if (event.target.closest('button, a')) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    goTo(event.clientX - left < width * 0.3 ? index - 1 : index + 1);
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
        <h2 className="wrapped-title small">Sin reproducciones en este lapso</h2>
        <p className="wrapped-text">
          {period.source === 'page'
            ? 'Esta página anota tus reproducciones desde que la usas. Prueba con «Todo el tiempo», con otra fuente o escucha algo y vuelve más tarde.'
            : 'Navidrome no tiene reproducciones de tu usuario en este lapso. Prueba con «Todo el tiempo» o con otra fuente.'}
        </p>
      </>
    );
  } else {
    body = slide.render();
  }

  return (
    <div className="wrapped-overlay" role="dialog" aria-modal="true" aria-label="Wrapped">
      <div className="wrapped-card" style={{ '--wrapped-hue': slide?.hue ?? 270 }}>
        <div className="wrapped-blobs" aria-hidden="true" />

        <div className="wrapped-top">
          <div className="wrapped-bars" aria-hidden="true">
            {slides.map((item, barIndex) => (
              <span key={item.id} className="wrapped-bar">
                <span
                  className="wrapped-bar-fill"
                  style={{ width: `${barIndex < index || (item.isLast && barIndex === index) ? 100 : barIndex === index ? progress * 100 : 0}%` }}
                />
              </span>
            ))}
          </div>
          <AtomoIconButton icono="close" etiqueta="Cerrar Wrapped" onClick={onClose} />
        </div>

        <div
          className="wrapped-stage"
          key={slide?.id ?? 'state'}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            clearTimeout(holdTimerRef.current);
            setIsHeld(false);
          }}
        >
          {body}
        </div>

        <p className="wrapped-source">{data && SOURCE_NOTES[data.source]}</p>
      </div>
    </div>
  );
}

export default WrappedStory;

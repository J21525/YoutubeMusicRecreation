import { lazy, Suspense, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import { PERIOD_OPTIONS, buildPeriod } from '../../utils/wrappedPeriods.js';
import '../Organisms/WrappedBuilder.css';

// El Wrapped (con sus animaciones) solo se descarga cuando se crea
const WrappedStory = lazy(() => import('./WrappedStory.jsx'));

const SOURCE_OPTIONS = [
  { value: 'page', label: 'Esta página' },
  { value: 'navidrome', label: 'Mi usuario de Navidrome' },
];

const SOURCE_HELP = {
  page: 'Usa el historial que esta web anota en este dispositivo cada vez que escuchas algo: fechas exactas, horarios y hábitos. Solo incluye lo escuchado aquí desde que empezó a anotar.',
  navidrome: 'Usa los contadores de tu usuario en Navidrome, que incluyen todo lo escuchado desde cualquier aplicación. «Todo el tiempo» es exacto; un lapso concreto es aproximado (Navidrome solo guarda la última fecha de cada canción) y no muestra hábitos de horario.',
};

const toInputDate = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

// Elige el lapso y crea el Wrapped
function WrappedBuilder() {
  const [periodValue, setPeriodValue] = useState('year');
  const [customFrom, setCustomFrom] = useState(() => toInputDate(new Date(Date.now() - 30 * 86_400_000)));
  const [customTo, setCustomTo] = useState(() => toInputDate(new Date()));
  const [sourceValue, setSourceValue] = useState('page');
  const [activePeriod, setActivePeriod] = useState(null);
  const [error, setError] = useState('');

  const handleCreate = () => {
    const period = buildPeriod(periodValue, customFrom, customTo);
    if (!period) {
      setError('Revisa las fechas: la inicial debe ser anterior o igual a la final.');
      return;
    }
    setError('');
    setActivePeriod({ ...period, source: sourceValue });
  };

  return (
    <section className="wrapped-builder">
      <AtomoTexto texto="Crea tu Wrapped" tipo="seccion" />
      <AtomoTexto texto="Un resumen en diapositivas de lo que escuchaste en el lapso que elijas: minutos, canciones, artistas, géneros y hábitos." />

      <AtomoTexto texto="¿De dónde salen los datos?" tipo="cancion" />
      <SegmentedControl etiqueta="Fuente de los datos" options={SOURCE_OPTIONS} value={sourceValue} onChange={setSourceValue} />
      <AtomoTexto texto={SOURCE_HELP[sourceValue]} />

      <AtomoTexto texto="¿De qué lapso?" tipo="cancion" />
      <SegmentedControl etiqueta="Lapso del Wrapped" options={PERIOD_OPTIONS} value={periodValue} onChange={setPeriodValue} />

      {periodValue === 'custom' && (
        <div className="wrapped-builder-dates">
          <AtomoTextField id="wrapped-from" label="Desde" type="date" value={customFrom} onChange={setCustomFrom} />
          <AtomoTextField id="wrapped-to" label="Hasta" type="date" value={customTo} onChange={setCustomTo} error={error} />
        </div>
      )}
      {periodValue !== 'custom' && error && <p className="wrapped-builder-error">{error}</p>}

      <div>
        <AtomoBoton texto="Crear Wrapped" tipo="primario" icono="sparkle" onClick={handleCreate} />
      </div>


      {activePeriod && (
        <Suspense fallback={null}>
          <WrappedStory period={activePeriod} onClose={() => setActivePeriod(null)} />
        </Suspense>
      )}
    </section>
  );
}

export default WrappedBuilder;

import { useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import SegmentedControl from '../Molecules/SegmentedControl.jsx';
import WrappedStory from './WrappedStory.jsx';
import { PERIOD_OPTIONS, buildPeriod } from '../../utils/wrappedPeriods.js';
import '../Organisms/WrappedBuilder.css';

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
  const [activePeriod, setActivePeriod] = useState(null);
  const [error, setError] = useState('');

  const handleCreate = () => {
    const period = buildPeriod(periodValue, customFrom, customTo);
    if (!period) {
      setError('Revisa las fechas: la inicial debe ser anterior o igual a la final.');
      return;
    }
    setError('');
    setActivePeriod(period);
  };

  return (
    <section className="wrapped-builder">
      <AtomoTexto texto="Crea tu Wrapped" tipo="seccion" />
      <AtomoTexto texto="Un resumen en diapositivas de lo que escuchaste en el lapso que elijas: minutos, canciones, artistas, géneros y hábitos." />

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

      <AtomoTexto texto="Las fechas exactas salen del historial que esta web anota en este dispositivo. Si aún no hay anotaciones en el lapso, se usa una aproximación con la última escucha que guarda Navidrome." />

      {activePeriod && <WrappedStory period={activePeriod} onClose={() => setActivePeriod(null)} />}
    </section>
  );
}

export default WrappedBuilder;

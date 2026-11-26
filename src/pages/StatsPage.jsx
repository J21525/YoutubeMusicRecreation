import { useState } from 'react';
import AtomoTexto from '../Components/Atoms/generalText.jsx';
import SegmentedControl from '../Components/Molecules/SegmentedControl.jsx';
import UserStatsView from '../Components/Organisms/UserStatsView.jsx';
import LibraryStatsView from '../Components/Organisms/LibraryStatsView.jsx';
import WrappedBuilder from '../Components/Organisms/WrappedBuilder.jsx';

const TABS = [
  { value: 'me', label: 'Mis estadísticas' },
  { value: 'library', label: 'Biblioteca' },
  { value: 'wrapped', label: 'Wrapped' },
];

function StatsPage() {
  const [tab, setTab] = useState('me');

  return (
    <section>
      <div className="page-title">
        <AtomoTexto texto="Estadísticas" tipo="seccion" />
      </div>
      <div className="page-section">
        <SegmentedControl etiqueta="Tipo de estadísticas" options={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === 'me' && <UserStatsView />}
      {tab === 'library' && <LibraryStatsView />}
      {tab === 'wrapped' && <WrappedBuilder />}
    </section>
  );
}

export default StatsPage;

import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/SettingRow.css';

// Una fila de la configuración: nombre + explicación a la izquierda, el control a la derecha
function SettingRow({ title, description, children }) {
  return (
    <div className="setting-row">
      <div className="setting-row-text">
        <AtomoTexto texto={title} tipo="cancion" />
        {description && <AtomoTexto texto={description} />}
      </div>
      <div className="setting-row-control">{children}</div>
    </div>
  );
}

export default SettingRow;

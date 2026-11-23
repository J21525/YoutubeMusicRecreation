import AtomoTexto from '../Atoms/generalText.jsx';
import '../Molecules/DetailHeader.css';

// image y meta son elementos ya armados (ej. <AtomoImagen ... />)
function DetailHeader({ image, label, title, meta, children }) {
  return (
    <header className="detail-header">
      {image}
      <div className="detail-header-info">
        {label && <AtomoTexto texto={label} tipo="etiqueta" />}
        <AtomoTexto texto={title} tipo="principal" />
        {meta}
        {children && <div className="detail-header-actions">{children}</div>}
      </div>
    </header>
  );
}

export default DetailHeader;

import AtomoSelect from '../Atoms/generalSelect.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import { getPageNumbers } from '../../utils/pagination.js';
import '../Molecules/Pagination.css';

// Barra de paginación: elementos por página, rango visible, números de página y anterior/siguiente.
function Pagination({
  page,
  pageCount,
  pageSize,
  totalItems,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}) {
  // Con pocos elementos no hace falta paginar
  if (totalItems <= Math.min(...pageSizeOptions)) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <nav className="pagination" aria-label="Paginación">
      <div className="pagination-size">
        <span>Elementos por página:</span>
        <AtomoSelect
          options={pageSizeOptions.map((size) => ({ value: String(size), label: String(size) }))}
          value={String(pageSize)}
          onChange={(value) => onPageSizeChange(Number(value))}
          etiqueta="Elementos por página"
        />
      </div>

      <span className="pagination-range" aria-live="polite">
        {from.toLocaleString('es')}-{to.toLocaleString('es')} de {totalItems.toLocaleString('es')}
      </span>

      <div className="pagination-pages">
        <button
          type="button"
          className="pagination-step"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <AtomoIcono nombre="chevron-left" tamano={18} />
          Anterior
        </button>

        {getPageNumbers(page, pageCount).map((number) =>
          typeof number === 'string' ? (
            <span key={number} className="pagination-gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={number}
              type="button"
              className={`pagination-page${number === page ? ' activo' : ''}`}
              aria-current={number === page ? 'page' : undefined}
              aria-label={`Página ${number}`}
              onClick={() => onPageChange(number)}
            >
              {number}
            </button>
          ),
        )}

        <button
          type="button"
          className="pagination-step"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Siguiente
          <AtomoIcono nombre="chevron-right" tamano={18} />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;

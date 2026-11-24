import AtomoInput from '../Atoms/generalInput.jsx';
import AtomoIcono from '../Atoms/generalIcon.jsx';
import AtomoSelect from '../Atoms/generalSelect.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';
import '../Molecules/BarraBusqueda.css';
import '../Molecules/CollectionToolbar.css';

// Filtro de texto + selector de orden + dirección, y un resumen ("Mostrando 50 de 1.234").
// sortOptions: { clave: { label } }
function CollectionToolbar({
  searchText,
  onSearchChange,
  searchPlaceholder = 'Filtrar esta lista',
  sortOptions,
  sort,
  onSortKeyChange,
  onToggleDirection,
  visibleCount,
  filteredCount,
  totalCount,
  isLoadingMore = false,
  defaultSortLabel = 'Orden original',
}) {
  const selectOptions = [
    { value: '', label: defaultSortLabel },
    ...Object.entries(sortOptions).map(([key, option]) => ({ value: key, label: option.label })),
  ];

  const isFiltered = filteredCount !== totalCount;

  return (
    <div className="collection-toolbar">
      <div className="collection-toolbar-controls">
        <div className="contenedor-busqueda collection-search">
          <span className="icono-lupa">
            <AtomoIcono nombre="search" tamano={18} />
          </span>
          <AtomoInput
            placeholder={searchPlaceholder}
            value={searchText}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchText && (
            <AtomoIconButton
              icono="close"
              etiqueta="Borrar filtro"
              tamano={18}
              onClick={() => onSearchChange('')}
            />
          )}
        </div>

        <div className="collection-sort">
          <AtomoSelect
            options={selectOptions}
            value={sort?.key ?? ''}
            onChange={onSortKeyChange}
            etiqueta="Ordenar por"
          />
          <AtomoIconButton
            icono={sort?.direction === 'desc' ? 'sort-down' : 'sort-up'}
            etiqueta={sort?.direction === 'desc' ? 'Orden descendente' : 'Orden ascendente'}
            disabled={!sort}
            onClick={onToggleDirection}
          />
        </div>
      </div>

      <p className="collection-summary" aria-live="polite">
        Mostrando {visibleCount.toLocaleString('es')} de {filteredCount.toLocaleString('es')}
        {isFiltered && ` (filtrado de ${totalCount.toLocaleString('es')})`}
        {isLoadingMore && ' · cargando más…'}
      </p>
    </div>
  );
}

export default CollectionToolbar;

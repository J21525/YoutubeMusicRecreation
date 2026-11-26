import '../Atoms/generalTextField.css';

// Campo de formulario con etiqueta, mensaje de error y un espacio opcional a la derecha (children)
function AtomoTextField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  name,
  autoComplete,
  error = '',
  disabled = false,
  readOnly = false,
  maxLength,
  autoFocus = false,
  children,
}) {
  return (
    <div className={`text-field${error ? ' has-error' : ''}${readOnly ? ' is-locked' : ''}`}>
      <label htmlFor={id} className="text-field-label">
        {label}
      </label>
      <div className="text-field-control">
        <input
          id={id}
          name={name}
          type={type}
          className="text-field-input"
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default AtomoTextField;

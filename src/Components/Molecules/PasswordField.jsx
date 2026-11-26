import { useState } from 'react';
import AtomoTextField from '../Atoms/generalTextField.jsx';
import AtomoIconButton from '../Atoms/generalIconButton.jsx';

// Campo de contraseña con botón para mostrarla u ocultarla
function PasswordField({ id, label = 'Contraseña', value, onChange, error, disabled, readOnly, autoFocus }) {
  const [isVisible, setIsVisible] = useState(false);
  const shown = isVisible && !readOnly;

  return (
    <AtomoTextField
      id={id}
      label={label}
      type={shown ? 'text' : 'password'}
      name="password"
      autoComplete="current-password"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled}
      readOnly={readOnly}
      autoFocus={autoFocus}
      maxLength={256}
    >
      {!readOnly && (
        <AtomoIconButton
          icono={shown ? 'eye-off' : 'eye'}
          etiqueta={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          tamano={20}
          disabled={disabled}
          onClick={() => setIsVisible((visible) => !visible)}
        />
      )}
    </AtomoTextField>
  );
}

export default PasswordField;

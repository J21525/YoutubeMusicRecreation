import { useRef } from 'react';
import './generalSlider.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Deslizador propio (barra de progreso y volumen). Funciona con mouse, táctil y teclado.
// - onChange: se llama mientras el usuario arrastra
// - onCommit: se llama al soltar (útil para no hacer "seek" en cada pixel)
function AtomoSlider({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  onCommit,
  etiqueta,
  valueText,
  orientation = 'horizontal',
  disabled = false,
  buffered = [], // tramos ya cargados: [{ start, end }] en las mismas unidades que min/max
  isBuffering = false,
}) {
  const trackRef = useRef(null);
  const lastValueRef = useRef(value);
  const isVertical = orientation === 'vertical';

  const range = max - min;
  const percent = range > 0 ? clamp(((value - min) / range) * 100, 0, 100) : 0;

  const valueFromPointer = (event) => {
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = isVertical
      ? 1 - (event.clientY - rect.top) / rect.height
      : (event.clientX - rect.left) / rect.width;
    const raw = min + clamp(ratio, 0, 1) * range;
    return clamp(Math.round(raw / step) * step, min, max);
  };

  const update = (nextValue) => {
    lastValueRef.current = nextValue;
    onChange?.(nextValue);
  };

  const handlePointerDown = (event) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    update(valueFromPointer(event));
  };

  const handlePointerMove = (event) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    update(valueFromPointer(event));
  };

  const handlePointerUp = (event) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    onCommit?.(lastValueRef.current);
  };

  const handleKeyDown = (event) => {
    if (disabled) return;
    const bigStep = Math.max(step, range / 10);
    const changes = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: bigStep,
      PageDown: -bigStep,
    };
    let nextValue = null;
    if (event.key in changes) nextValue = clamp(value + changes[event.key], min, max);
    if (event.key === 'Home') nextValue = min;
    if (event.key === 'End') nextValue = max;
    if (nextValue === null) return;
    event.preventDefault();
    update(nextValue);
    onCommit?.(nextValue);
  };

  return (
    <div
      className={`slider ${orientation}${disabled ? ' disabled' : ''}`}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={etiqueta}
      aria-orientation={orientation}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <div className={`slider-track${isBuffering ? ' is-buffering' : ''}`} ref={trackRef}>
        {!isVertical &&
          range > 0 &&
          buffered.map((part) => {
            const start = clamp(((part.start - min) / range) * 100, 0, 100);
            const end = clamp(((part.end - min) / range) * 100, 0, 100);
            return (
              <div
                key={`${part.start}-${part.end}`}
                className="slider-buffered"
                style={{ left: `${start}%`, width: `${Math.max(0, end - start)}%` }}
              />
            );
          })}
        <div
          className="slider-fill"
          style={isVertical ? { height: `${percent}%` } : { width: `${percent}%` }}
        />
        <div
          className="slider-thumb"
          style={isVertical ? { bottom: `${percent}%` } : { left: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default AtomoSlider;

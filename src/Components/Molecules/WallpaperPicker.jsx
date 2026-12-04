import { useRef, useState } from 'react';
import AtomoBoton from '../Atoms/generalbutton.jsx';
import { WALLPAPERS, wallpaperToCss } from '../../config/wallpapers.js';
import { deleteImage, getImageUrl, saveImage } from '../../services/appDb.js';
import { imageFileToBlob } from '../../utils/profileStorage.js';
import '../Molecules/WallpaperPicker.css';

// Elige el fondo de pantalla: ninguno, uno de los dibujos incluidos o una foto propia (guardada solo en este dispositivo)
function WallpaperPicker({ accountId, value, onChange }) {
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const customUrl = getImageUrl(`wallpaper:${accountId}`);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      await saveImage(`wallpaper:${accountId}`, await imageFileToBlob(file, 1920));
      setError('');
      onChange('custom'); // el contador de revisión lo sube quien llama
    } catch (caught) {
      setError(caught.message);
    }
  };

  const removeCustom = async () => {
    await deleteImage(`wallpaper:${accountId}`);
    onChange('none');
  };

  return (
    <div className="wallpaper-picker">
      <div className="wallpaper-grid" role="radiogroup" aria-label="Fondo de pantalla">
        <button
          type="button"
          role="radio"
          aria-checked={value === 'none'}
          className={`wallpaper-option wallpaper-none${value === 'none' ? ' is-selected' : ''}`}
          onClick={() => onChange('none')}
        >
          Ninguno
        </button>
        {WALLPAPERS.map((wallpaper) => (
          <button
            key={wallpaper.id}
            type="button"
            role="radio"
            aria-checked={value === wallpaper.id}
            aria-label={wallpaper.label}
            title={wallpaper.label}
            className={`wallpaper-option${value === wallpaper.id ? ' is-selected' : ''}`}
            style={{ backgroundImage: wallpaperToCss(wallpaper) }}
            onClick={() => onChange(wallpaper.id)}
          />
        ))}
        {customUrl && (
          <button
            type="button"
            role="radio"
            aria-checked={value === 'custom'}
            aria-label="Mi foto"
            title="Mi foto"
            className={`wallpaper-option${value === 'custom' ? ' is-selected' : ''}`}
            style={{ backgroundImage: `url("${customUrl}")` }}
            onClick={() => onChange('custom')}
          />
        )}
      </div>
      <div className="wallpaper-actions">
        <AtomoBoton texto={customUrl ? 'Cambiar mi foto' : 'Usar mi propia foto'} onClick={() => fileInputRef.current?.click()} />
        {customUrl && <AtomoBoton texto="Quitar mi foto" onClick={removeCustom} />}
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleFile} />
      </div>
      {error && (
        <p className="wallpaper-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default WallpaperPicker;

import { useEffect, useRef, useState } from 'react';
import AtomoTexto from '../Atoms/generalText.jsx';
import QuickPicker from '../Molecules/QuickPicker.jsx';
import { usePlayback } from '../../hooks/usePlayback.js';
import { useSettings } from '../../hooks/useSettings.js';
import { VISUALIZER_OPTIONS } from '../../config/nowPlayingOptions.js';
import { VISUALIZER_DRAWERS } from '../../utils/visualizerDrawers.js';
import '../Organisms/NowPlayingPanels.css';
import '../Organisms/AudioVisualizerView.css';

// Visualizador del audio en vivo (Web Audio API). El tipo se elige con el selector rápido y se recuerda.
function AudioVisualizerView({ color }) {
  const { getAnalyser, isPlaying } = usePlayback();
  const { settings, updateNowPlaying } = useSettings();
  const type = settings.nowPlaying.visualizer;

  const canvasRef = useRef(null);
  const [noSignal, setNoSignal] = useState(false);

  // El bucle de dibujo no debe reiniciarse cada vez que cambia el tiempo de reproducción,
  // así que leemos estos valores desde referencias.
  const getAnalyserRef = useRef(getAnalyser);
  const isPlayingRef = useRef(isPlaying);
  useEffect(() => {
    getAnalyserRef.current = getAnalyser;
    isPlayingRef.current = isPlaying;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    // Se pide dentro del efecto: crea la cadena de audio la primera vez
    const analyser = getAnalyserRef.current();
    if (!analyser) {
      const frame = requestAnimationFrame(() => setNoSignal(true));
      return () => cancelAnimationFrame(frame);
    }

    const context = canvas.getContext('2d');
    const freq = new Uint8Array(analyser.frequencyBinCount);
    const wave = new Uint8Array(analyser.fftSize);
    const draw = VISUALIZER_DRAWERS[type] ?? VISUALIZER_DRAWERS.bars;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let frame = 0;
    let silentFrames = 0;
    let reportedSilence = false;

    const render = (time) => {
      analyser.getByteFrequencyData(freq);
      analyser.getByteTimeDomainData(wave);
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      draw(context, canvas.clientWidth, canvas.clientHeight, { freq, wave, time }, color);

      // Si suena música pero el analizador no recibe nada, avisamos (por ejemplo, si el servidor
      // de audio está en otro origen sin CORS, el navegador entrega silencio a Web Audio).
      if (isPlayingRef.current) {
        let peak = 0;
        for (let i = 0; i < freq.length; i += 8) peak = Math.max(peak, freq[i]);
        if (peak === 0) {
          silentFrames += 1;
          if (silentFrames > 180 && !reportedSilence) {
            reportedSilence = true;
            setNoSignal(true);
          }
        } else {
          silentFrames = 0;
          if (reportedSilence) {
            reportedSilence = false;
            setNoSignal(false);
          }
        }
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [type, color]);

  return (
    <div className="np-panel visualizer-panel">
      <div className="np-panel-header">
        <h3 className="np-panel-title">Visualizador</h3>
      </div>

      <QuickPicker
        etiqueta="Tipo de visualizador"
        options={VISUALIZER_OPTIONS}
        value={type}
        onChange={(value) => updateNowPlaying('visualizer', value)}
      />

      <div className="visualizer-stage">
        <canvas ref={canvasRef} className="visualizer-canvas" aria-label="Visualizador de audio" />
        {noSignal && (
          <AtomoTexto texto="No se detecta señal de audio. Si el sonido sí se escucha, el servidor de música podría no permitir su análisis." />
        )}
      </div>
    </div>
  );
}

export default AudioVisualizerView;

import { Component } from 'react';

// Si algún componente falla al dibujarse, React desmonta toda la app y solo queda el fondo
// (pantalla negra). Este contenedor atrapa el error y lo muestra para poder diagnosticarlo.
// Debe ser una clase: es la única forma que tiene React de atrapar errores de render.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Render error:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div role="alert" style={{ maxWidth: 720, margin: '10vh auto', padding: 24, color: '#fff', fontFamily: 'sans-serif' }}>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>Algo salió mal</h1>
        <p style={{ color: '#aaa', marginBottom: 16 }}>La aplicación encontró un error inesperado.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#212121', padding: 16, borderRadius: 8, fontSize: 13 }}>
          {String(error?.message ?? error)}
        </pre>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{ marginTop: 16, padding: '10px 20px', borderRadius: 20, border: 0, cursor: 'pointer', fontWeight: 600 }}
        >
          Recargar la página
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;

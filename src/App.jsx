import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './App.css';

const elemento = <h1>Hola</h1>;

createRoot(document.getElementById('root')).render(
  elemento
);

export default App;

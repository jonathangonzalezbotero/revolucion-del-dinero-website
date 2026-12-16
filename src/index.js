import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/shared.css';
import App from './App';

// createRoot y no hydrateRoot: el HTML ya viene pintado, pero los enlaces dependen del visitante (?ref= de
// referidos) y la hidratación no corrige atributos distintos. React reemplaza el contenido al montar.
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

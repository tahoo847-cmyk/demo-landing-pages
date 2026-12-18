import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/preloader.css';
import './styles/hero.css';

// Always open at the top: the hero's reveal assumes the camera's resting frame,
// and a restored scroll position would start the visitor mid-flight.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

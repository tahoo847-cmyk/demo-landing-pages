import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './styles.css';
import { App } from './App';
import { actions, getState } from './store/store';

// Dev-only hook for scripted QA of the shared order flow.
if (import.meta.env.DEV) Object.assign(window, { __buju: { actions, getState } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

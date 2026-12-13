import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/redesign.css';
import App from './App';

// Demo only: /reservations?panne=ressources opens the app with the Resource service down.
import { USE_MOCKS } from './config/api';
import { setDown } from './services/mock/mockServer';

if (USE_MOCKS && new URLSearchParams(window.location.search).get('panne') === 'ressources') {
  setDown('resource', true);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

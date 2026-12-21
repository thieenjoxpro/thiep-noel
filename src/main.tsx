import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { useFlow, type Step } from './app/store';
import './styles/index.css';

// Fonts: non-render-blocking (see index.html). display=swap shows fallback text immediately.
const FONTS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Pacifico&display=swap';
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = FONTS;
document.head.appendChild(fontLink);

// Dev-only: open a screen directly with ?step=crop etc. for design review.
if (import.meta.env.DEV) {
  const step = new URLSearchParams(window.location.search).get('step');
  const steps: readonly Step[] = ['landing', 'permissions', 'bonus', 'welcome', 'photo', 'crop', 'manualCrop', 'fortune'];
  if (step && (steps as readonly string[]).includes(step)) useFlow.setState({ step: step as Step });
  // ?reset-bonus forgets the bonus game result on this device, to play it again.
  if (new URLSearchParams(window.location.search).has('reset-bonus')) localStorage.removeItem('thiep-noel:bonus');
}

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { useFlow, type Step } from './app/store';
import './styles/index.css';

// Dev-only: open a screen directly with ?step=crop etc. for design review.
if (import.meta.env.DEV) {
  const step = new URLSearchParams(window.location.search).get('step');
  const steps: readonly Step[] = ['welcome', 'photo', 'crop', 'manualCrop', 'globe'];
  if (step && (steps as readonly string[]).includes(step)) useFlow.setState({ step: step as Step });
}

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

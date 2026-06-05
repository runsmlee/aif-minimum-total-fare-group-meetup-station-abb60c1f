import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// Track initial page view
if (typeof window !== 'undefined' && window.aif?.track) {
  window.aif.track('page_view', { path: window.location.pathname });
}

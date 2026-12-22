import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import { initAnalytics } from './lib/analytics.ts';
import './index.css';

initAnalytics(); // no-op unless VITE_PLAUSIBLE_DOMAIN is set at build time

const app = (
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

const root = document.getElementById('root')!;
if (root.hasAttribute('data-prerendered')) {
  hydrateRoot(root, app);
} else {
  // The static HTML carries route metadata for link unfurlers (index.html's
  // defaults, or a prerendered route's own tags). SEO.tsx renders the same
  // tags, so drop the static copies first to avoid doubling them. The two
  // site-wide Twitter handles are not rendered by SEO.tsx and stay.
  document.head
    .querySelectorAll('[data-prerender-head], [data-rh]:not([name="twitter:site"]):not([name="twitter:creator"])')
    .forEach((tag) => tag.remove());
  createRoot(root).render(app);
}

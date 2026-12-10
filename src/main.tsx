import { startTransition, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { TaxonomyProvider } from './hooks/useTaxonomy';
import { DataCacheContext, parseDataCache } from './hooks/useAsync';
import App from './App';
import './index.css';

const container = document.getElementById('root')!;
// Data the page was pre-rendered with (absent in development and on the app shell).
const snapshot = parseDataCache(document.getElementById('__MADZO_DATA__')?.textContent);

const tree = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <DataCacheContext.Provider value={snapshot}>
          <TaxonomyProvider>
            <App />
          </TaxonomyProvider>
        </DataCacheContext.Provider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);

/** Pages whose content depends on the query string; their HTML was built without one. */
const QUERY_DEPENDENT = ['/properties', '/contact'];
const path = location.pathname.replace(/(.)\/$/, '$1');
const matchesPrerender =
  container.dataset.path === path && !(location.search && QUERY_DEPENDENT.includes(path));

if (matchesPrerender) {
  // Attach to the pre-rendered HTML instead of rebuilding it. As a transition, hydration works in
  // small slices that yield to the browser, so the page keeps painting and responding meanwhile.
  startTransition(() => {
    hydrateRoot(container, tree, {
      onRecoverableError: (error) => console.error('[hydration]', error),
    });
  });
} else {
  // Development, /admin, unknown URLs, filtered listings: render from scratch (replaces any HTML present).
  createRoot(container).render(tree);
}

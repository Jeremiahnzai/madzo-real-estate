/**
 * Build-time entry: renders a route to HTML for pre-rendering (see scripts/prerender.mjs).
 * Not shipped to the browser.
 */
import { StrictMode } from 'react';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { TaxonomyProvider } from './hooks/useTaxonomy';
import { DataCacheContext, dataCacheErrors, serializeDataCache, type DataCache } from './hooks/useAsync';
import { backendMode, getProperties } from './services/api';
import { site } from './config/site';

export { backendMode };
/** Live address, for the sitemap and robots.txt. */
export const siteUrl = site.url.replace(/\/$/, '');
import App from './App';

export function createApp(url: string) {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const cache: DataCache = new Map();
  const element = (
    <StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <DataCacheContext.Provider value={cache}>
            <TaxonomyProvider>
              <App />
            </TaxonomyProvider>
          </DataCacheContext.Provider>
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  );
  return {
    element,
    /** Call after rendering has finished. */
    head: () => {
      const h = helmetContext.helmet;
      if (!h) return '';
      return [h.title, h.meta, h.link, h.script].map((part) => part.toString()).filter(Boolean).join('\n    ');
    },
    data: () => serializeDataCache(cache),
    /** Data loads that failed while rendering; the page would ship without that content. */
    errors: () => dataCacheErrors(cache),
  };
}

/** Public routes to pre-render, with the page module each one loads (for modulepreload hints). */
export async function getPrerenderRoutes(): Promise<{ path: string; module: string | null }[]> {
  const pages: [string, string | null][] = [
    ['/', null],
    ['/properties', 'src/pages/Properties.tsx'],
    ['/sell', 'src/pages/Sell.tsx'],
    ['/property-management', 'src/pages/PropertyManagement.tsx'],
    ['/services', 'src/pages/Services.tsx'],
    ['/about', 'src/pages/About.tsx'],
    ['/contact', 'src/pages/Contact.tsx'],
    ['/privacy', 'src/pages/Legal.tsx'],
    ['/terms', 'src/pages/Legal.tsx'],
  ];
  const listings = await getProperties();
  return [
    ...pages.map(([path, module]) => ({ path, module })),
    ...listings.map((p) => ({ path: `/properties/${p.slug}`, module: 'src/pages/PropertyDetail.tsx' })),
  ];
}

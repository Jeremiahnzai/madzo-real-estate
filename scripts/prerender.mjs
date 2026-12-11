/**
 * Pre-renders every public route to static HTML after `vite build`.
 *
 * Visitors (and search engines) get the full page in the first response instead of
 * an empty shell waiting for JavaScript; React then hydrates it in the browser.
 *
 * Output in dist/:
 *   index.html, about.html, properties.html, properties/<slug>.html, …  (clean URLs)
 *   spa.html   the empty app shell, served for /admin
 *   404.html   the same shell, served with a 404 status for unknown URLs
 *   sitemap.xml, robots.txt   listing every pre-rendered page
 *
 * With Supabase configured, page data and the listing pages come from the database at
 * build time, so rebuild whenever listings change. If any data fails to load, the build
 * fails rather than publishing pages with missing content.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { Writable } from 'node:stream';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// React's production server renderer: faster, and no development-only warnings.
process.env.NODE_ENV = 'production';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { createApp, getPrerenderRoutes, siteUrl, backendMode } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { renderToPipeableStream } = await import('react-dom/server');

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(path.join(dist, '.vite', 'manifest.json'), 'utf8'));

/** Renders to a string once everything — lazy pages and data — has resolved. */
function renderToHtml(element) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const errors = [];
    const sink = new Writable({
      write(chunk, _enc, cb) {
        chunks.push(Buffer.from(chunk));
        cb();
      },
      final(cb) {
        cb();
        if (errors.length) return reject(errors[0]);
        // React 18's stream encoder flushes its whole 2048-byte buffer when a multi-byte character
        // (e.g. "—") doesn't fit in the space left, so the unused tail goes out as zero bytes and the
        // character follows in the next chunk. NUL never belongs in HTML: drop those bytes, then
        // decode once so a character split across chunks stays intact.
        const bytes = Buffer.concat(chunks);
        resolve(bytes.filter((b) => b !== 0).toString('utf8'));
      },
    });
    const stream = renderToPipeableStream(element, {
      onAllReady: () => stream.pipe(sink),
      onShellError: reject,
      // A component threw: React would silently fall back to client rendering. Fail the build instead.
      onError: (err) => void errors.push(err),
    });
  });
}

/** <link rel="modulepreload"> for a lazily loaded page and its imports, so hydration doesn't wait on a request chain. */
function preloadsFor(moduleKey) {
  if (!moduleKey) return '';
  if (!manifest[moduleKey]) throw new Error(`Not in the build manifest: ${moduleKey}`);
  const files = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || files.has(chunk.file)) return;
    files.add(chunk.file);
    chunk.imports?.forEach(visit);
  };
  visit(moduleKey);
  return [...files]
    .filter((file) => !template.includes(`/${file}"`)) // already loaded by the entry
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join('\n    ');
}

const outFile = (route) => (route === '/' ? 'index.html' : `${route.slice(1)}.html`);

// Keep the untouched shell first: index.html is about to be overwritten.
await writeFile(path.join(dist, 'spa.html'), template);
await writeFile(path.join(dist, '404.html'), template);

const routes = await getPrerenderRoutes();
for (const { path: route, module } of routes) {
  const app = createApp(route);
  const body = await renderToHtml(app.element);
  const failed = app.errors();
  if (failed.length) {
    const detail = failed.map(({ key, error }) => `${key}: ${error instanceof Error ? error.message : String(error)}`).join('\n  ');
    throw new Error(`Could not load data for ${route}:\n  ${detail}`);
  }
  const head = [app.head(), preloadsFor(module)].filter(Boolean).join('\n    ');

  let html = template
    // The page's own title, description, canonical, Open Graph and JSON-LD replace the defaults.
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace(
      /<div id="root">[\s\S]*?<\/div>/,
      () =>
        `<div id="root" data-path="${route}">${body}</div>\n    <script id="__MADZO_DATA__" type="application/json">${app.data()}</script>`,
    );
  if (!html.includes(`data-path="${route}"`)) throw new Error(`Could not inject ${route} into the template`);

  const file = path.join(dist, outFile(route));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(`  prerendered ${route.padEnd(58)} ${(Buffer.byteLength(html) / 1024).toFixed(1)} kB`);
}

// Sitemap and robots.txt, from the same routes.
const today = new Date().toISOString().slice(0, 10);
const sitemapHints = {
  '/': ['1.0', 'weekly'],
  '/properties': ['0.9', 'daily'],
  '/about': ['0.6', 'monthly'],
  '/contact': ['0.6', 'monthly'],
  '/privacy': ['0.2', 'yearly'],
  '/terms': ['0.2', 'yearly'],
};
const priority = (route) => sitemapHints[route] ?? (route.startsWith('/properties/') ? ['0.8', 'weekly'] : ['0.7', 'monthly']);
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(({ path: route }) => {
    const [pr, cf] = priority(route);
    return `  <url><loc>${xmlEscape(siteUrl + (route === '/' ? '/' : route))}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`;
  })
  .join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

// Build-only artefacts: not part of the deployed site.
await rm(path.join(dist, '.vite'), { recursive: true, force: true });
await rm(ssrDir, { recursive: true, force: true });
console.log(`✓ ${routes.length} pages pre-rendered from ${backendMode === 'supabase' ? 'Supabase' : 'demo data'}, sitemap.xml written for ${siteUrl}`);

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
 *
 * Listings added in the admin only exist in that browser's storage, so they are not
 * pre-rendered; with a real backend, rebuild (or render on request) when listings change.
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

const { createApp, getPrerenderRoutes } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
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

// Build-only artefacts: not part of the deployed site.
await rm(path.join(dist, '.vite'), { recursive: true, force: true });
await rm(ssrDir, { recursive: true, force: true });
console.log(`✓ ${routes.length} pages pre-rendered`);

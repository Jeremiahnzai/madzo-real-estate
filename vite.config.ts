import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const distDir = fileURLToPath(new URL('./dist', import.meta.url));

/**
 * Makes `npm run preview` route like Cloudflare (wrangler.jsonc + public/_redirects):
 * clean URLs serve pre-rendered .html files, /admin gets the app shell, anything else is a 404.
 */
function hostRouting(): Plugin {
  return {
    name: 'madzo-host-routing',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const path = decodeURIComponent(url.pathname).replace(/(.)\/$/, '$1');
        if (/\.[a-z0-9]+$/i.test(path)) return next(); // assets and real files
        if (path === '/admin' || path.startsWith('/admin/')) {
          req.url = '/spa.html';
          return next();
        }
        const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
        if (existsSync(`${distDir}/${file}`)) {
          req.url = `/${file}`;
          return next();
        }
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(readFileSync(`${distDir}/404.html`));
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), hostRouting()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  ssr: {
    // Its package entry is CommonJS without named ESM exports; bundle it into the pre-render build.
    noExternal: ['react-helmet-async'],
  },
  build: {
    // The pre-render step reads the manifest to preload each page's own chunk.
    manifest: !isSsrBuild,
    rolldownOptions: {
      output: isSsrBuild
        ? {}
        : {
            // Long-lived vendor chunks: they change only when these libraries are upgraded.
            codeSplitting: {
              groups: [
                {
                  name: 'react',
                  test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|react-helmet-async|react-fast-compare|invariant|shallowequal|cookie|set-cookie-parser)[\\/]/,
                },
                { name: 'forms', test: /[\\/]node_modules[\\/](react-hook-form|zod|@hookform[\\/]resolvers|@standard-schema)[\\/]/ },
              ],
            },
          },
    },
  },
}));

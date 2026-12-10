/**
 * Writes public/sitemap.xml and public/robots.txt before each build.
 * Reads the production domain from src/config/site.ts and listing slugs from
 * src/data/properties.ts. Once listings come from a real backend, fetch slugs
 * from the API here instead.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteSrc = readFileSync(join(root, 'src/config/site.ts'), 'utf8');
const propsSrc = readFileSync(join(root, 'src/data/properties.ts'), 'utf8');

const domain = (siteSrc.match(/url:\s*'([^']+)'/) ?? [])[1]?.replace(/\/$/, '');
if (!domain) throw new Error('Could not read site.url from src/config/site.ts');

const slugs = [...propsSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
const staticRoutes = [
  ['/', '1.0', 'weekly'],
  ['/properties', '0.9', 'daily'],
  ['/properties?purpose=buy', '0.8', 'daily'],
  ['/properties?purpose=rent', '0.8', 'daily'],
  ['/sell', '0.7', 'monthly'],
  ['/property-management', '0.7', 'monthly'],
  ['/services', '0.7', 'monthly'],
  ['/about', '0.6', 'monthly'],
  ['/contact', '0.6', 'monthly'],
  ['/privacy', '0.2', 'yearly'],
  ['/terms', '0.2', 'yearly'],
];
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, '&amp;');
const urls = [
  ...staticRoutes.map(([p, pr, cf]) => ({ loc: domain + p, pr, cf })),
  ...slugs.map((s) => ({ loc: `${domain}/properties/${s}`, pr: '0.8', cf: 'weekly' })),
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${today}</lastmod><changefreq>${u.cf}</changefreq><priority>${u.pr}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'public/sitemap.xml'), xml);
writeFileSync(join(root, 'public/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${domain}/sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} URLs (${slugs.length} listings) for ${domain}`);

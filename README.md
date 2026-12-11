# MADZO Real Estate — website

Premium coastal real estate website for MADZO Real Estate, Bofa, Kilifi, Kenya.
Vite + React + TypeScript + Tailwind CSS. A frontend-only preview: data is stored in the browser (localStorage) behind a single service module, ready to be swapped for a real backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # sitemap/robots, type-check, client build, then pre-renders every public page to dist/
npm run preview    # serves dist/ the way Cloudflare will (clean URLs, /admin shell, real 404s)
npm run preview:cloudflare   # builds, then runs dist/ in Cloudflare's own local runtime
npm run deploy     # builds and deploys to Cloudflare (first run: `npx wrangler login`)
```

Node.js 22.19 or newer is required (Wrangler's minimum).

**Admin:** `/admin` — demo login `admin@madzo.demo` / `madzo-demo-2026` (set in `src/config/site.ts`).
This is demo authentication only; the credentials ship in the client bundle.

## Structure

```
public/                 favicon, logo-light/dark SVGs, robots.txt + sitemap.xml (generated), Cloudflare _redirects + _headers
scripts/                generate-sitemap.mjs (before the build), prerender.mjs (after it)
src/
  main.tsx              browser entry: hydrates pre-rendered HTML, or renders from scratch
  entry-server.tsx      build-time entry used by the pre-render step (not shipped)
  config/site.ts        ← every business detail still to confirm (placeholders)
  config/media.ts       ← page imagery (heroes, editorial bands)
  data/                 seed data: properties, locations, categories, testimonials, services, image registry
  services/api.ts       ← the only module that reads/writes data (swap for a real backend here)
  types.ts              data model
  pages/                Home, Properties, PropertyDetail, Sell, PropertyManagement, Services, About, Contact, Legal, NotFound
  admin/                lazy-loaded dashboard: overview, properties + editor, enquiries, testimonials, locations & categories
  components/           layout (header, footer, banners), ui, property (card, search, gallery/lightbox), forms, map (lazy Leaflet)
  hooks/ lib/           data hooks, focus trap, formatting, zod schemas, links (WhatsApp/tel/mailto/maps)
```

## Pre-rendering

`npm run build` renders every public page to static HTML after the normal Vite build:
home, properties, each listing, sell, property management, services, about, contact, privacy and terms.

- Visitors and search engines get the full page in the first response. React then *hydrates* it, attaching to the existing HTML rather than rebuilding it.
- Data a page loads through `useAsync(loader, deps, key)` is captured at build time and embedded in the page (`<script id="__MADZO_DATA__">`), so the browser's first render matches the HTML exactly. Give any new public data call a unique `key`, or it will render its loading state in the static HTML.
- Output uses clean URLs: `dist/about.html` is served at `/about`, `dist/properties/<slug>.html` at `/properties/<slug>`. `dist/spa.html` is the empty app shell for `/admin`, and `dist/404.html` (the same shell, served with a 404 status) handles unknown URLs.
- Filtered listing links (`/properties?purpose=rent`) and contact links with a query are rendered in the browser, since their HTML was built without one.
- **Rebuild when listings change.** Listings added in the admin are stored in that browser only, so they are not pre-rendered. Once listings live in a database, trigger a rebuild (a Cloudflare Workers Builds deploy hook) whenever a listing is saved.

## Deploying to Cloudflare

The site deploys as a Cloudflare Worker that serves only static files (no server code). Everything is configured:

- `wrangler.jsonc` — Worker name `madzo-real-estate`, serves `dist/`. `/about` serves `about.html` (and `/about.html` or `/about/` redirect to `/about`). Unknown URLs get `404.html` with a 404 status.
- `public/_redirects` — `/admin` and `/admin/*` get the app shell (`spa.html`).
- `public/_headers` — build files in `/assets/` are cached for a year (their names change on every build).
- `.node-version` — Node version for Cloudflare's build servers.

**Option A — deploy automatically from GitHub (recommended).** In the Cloudflare dashboard: *Workers & Pages → Create → Import a repository*, pick `madzo-real-estate`, then set:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | *(leave empty)* |

Every push to `main` then builds and deploys. The live site is `https://madzo-real-estate.pages.dev` (Cloudflare Pages) until a custom domain is added.

**Option B — deploy from your computer.** `npx wrangler login` once, then `npm run deploy`.

## Replace before launch

| Placeholder | Where |
|---|---|
| Phone, WhatsApp number, email, office hours | `src/config/site.ts` → `contact` |
| Custom domain, once you have one (canonical URLs, sitemap, share links) | `src/config/site.ts` → `url` (now `https://madzo-real-estate.pages.dev`) |
| Office coordinates (currently approximate Bofa) | `src/config/site.ts` → `office` |
| EARB registration number | `src/config/site.ts` → `earbRegistration` |
| Social profile URLs (currently `#`, shown as "coming soon") | `src/config/site.ts` → `social` |
| Demo admin credentials → real authentication | `src/config/site.ts`, `src/services/api.ts` (`adminLogin`) |
| All 12 demo listings (titles, prices, descriptions, coordinates) | Admin dashboard, or `src/data/properties.ts` |
| Listing photos (Unsplash stock) | Admin → property editor → Images |
| Page photography (heroes, bands) | `src/config/media.ts` |
| Location photos and descriptions | Admin → Locations & categories |
| Sample testimonials (labelled "Sample testimonial") | Admin → Testimonials (mark verified only with client consent) |
| Team section ("Team profile coming soon") | `src/pages/About.tsx` |
| Privacy Policy and Terms (starting drafts) | `src/pages/Legal.tsx` — have MADZO's advocate review |
| Default share image (Open Graph) | `src/config/site.ts` → `ogImage` |
| "Preview site" banner and "Demo listing" tags | Remove the banner in `src/components/layout/DemoBanner.tsx`; untick "Show Demo listing tag" per listing |

## Going live — recommended next steps

1. **Backend and auth:** Supabase (Postgres + Auth + Storage) fits well. Re-implement the functions in `src/services/api.ts` against Supabase tables (`properties`, `enquiries`, `testimonials`, `locations`, `property_types`), protect `/admin` with Supabase Auth, and enforce row-level security so only staff can write.
2. **Enquiry notifications:** a Supabase Edge Function (or Resend/Postmark) that emails the office and sends an auto-reply when an enquiry row is inserted.
3. **Image hosting:** Supabase Storage or Cloudinary for MADZO's own photography, with real uploads in the Sell form and the admin image manager.
4. **Rebuild on content changes:** with listings in a database, call a deploy hook when a listing is created, edited or deleted, so its pre-rendered page and the sitemap stay current.
5. **Domain:** add the custom domain to the Worker in the Cloudflare dashboard, then update `site.url` and rebuild.
6. **Analytics:** Google Analytics 4 or Plausible. Add a cookie notice if analytics cookies are used, and update the privacy policy first.

## Known limitations

- Data lives in each visitor's browser (localStorage). Admin edits are visible only in the browser that made them until a backend is connected. In that browser, a pre-rendered page briefly shows the build-time content before the stored edit replaces it.
- Demo authentication is not secure.
- Photos chosen in the Sell form are previewed locally and are not uploaded.
- Sitemap listing URLs come from the seed file; once listings live in a database, generate them from the API.
- Mobile Lighthouse performance (median of 3 runs, simulated slow 4G): home 98, services 99, about 95, contact 95, property management 94, sell 92, properties 85, listing pages 86. Accessibility, Best Practices and SEO score 100. The two listing views are held back by large hero photos loaded from Unsplash; serving MADZO's own photos from an image CDN at the sizes used would close most of the gap.
- Map pins are offset demo positions, labelled as such on every map.

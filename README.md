# MADZO Real Estate — website

Premium coastal real estate website for MADZO Real Estate, Bofa, Kilifi, Kenya.
Vite + React + TypeScript + Tailwind CSS, with Supabase (Postgres + Auth) as the backend. Without Supabase settings the site runs on built-in demo data kept in each browser, so previews and local development work with no database.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # sitemap/robots, type-check, client build, then pre-renders every public page to dist/
npm run preview    # serves dist/ the way Cloudflare will (clean URLs, /admin shell, real 404s)
npm run preview:cloudflare   # builds, then runs dist/ in Cloudflare Pages' own local runtime
npm run deploy     # builds and uploads to Cloudflare Pages from this computer (first run: `npx wrangler login`)
npm run db:seed-sql          # regenerates supabase/seed.sql from the demo data in src/data
```

Node.js 22.19 or newer is required (Wrangler's minimum).

**Admin:** `/admin`. With Supabase, staff sign in with their own accounts (see below).
In demo mode the login is `admin@madzo.demo` / `madzo-demo-2026` (set in `src/config/site.ts`). That is demo authentication only: the credentials ship in the client bundle.

## Structure

```
public/                 favicon (svg + ico), home-screen icons + site.webmanifest, logo-light/dark SVGs, Cloudflare _redirects + _headers
scripts/                prerender.mjs (after the build; also writes sitemap.xml + robots.txt), generate-seed.mjs
supabase/               migrations/ (schema + row-level security), seed.sql (demo content, generated)
src/
  main.tsx              browser entry: hydrates pre-rendered HTML, or renders from scratch
  entry-server.tsx      build-time entry used by the pre-render step (not shipped)
  config/site.ts        ← every business detail still to confirm (placeholders)
  config/media.ts       ← page imagery (heroes, editorial bands)
  data/                 seed data: properties, locations, categories, testimonials, services, image registry
  services/api.ts       ← the only module components use for data; forwards to one of:
    supabase.ts         the Supabase backend (when configured)
    local.ts            the demo backend (seed data + localStorage)
  services/config.ts    picks the backend from VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY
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
- **Rebuild when listings change.** With Supabase, pages are rendered from the database at build time, so a new or edited listing appears in the pre-rendered HTML and the sitemap after the next build. Set up the deploy hook below to rebuild automatically. Until then, a new listing still opens in the browser, but its address returns a 404 status to search engines.
- **The build stops if the database can't be reached** ("Could not load listings…"), rather than publishing pages with missing content. Cloudflare keeps serving the previous deploy.
- In demo mode, listings added in the admin exist only in that browser, so they are never pre-rendered.

## Supabase backend

The schema lives in [supabase/migrations/](supabase/migrations/). Visitors can read listings, locations, categories and testimonials, and can submit enquiries but not read them back. Only **staff** (signed-in users listed in the `staff` table) can change content or see enquiries. Row-level security enforces this in the database, so the publishable key in the browser grants nothing more.

### First-time setup

1. **Create a project** at [supabase.com](https://supabase.com) (a region near Kenya, e.g. Frankfurt or Mumbai, keeps requests quick).
2. **Create the tables.** In the dashboard, open *SQL Editor* and run the migration file(s) in `supabase/migrations/`, in order. Then run `supabase/seed.sql` to load the demo listings, locations, categories and sample testimonials.
   Or, with the Supabase CLI: `npx supabase login`, `npx supabase link --project-ref <ref>`, then `npx supabase db push --include-seed`.
3. **Turn off public sign-ups:** *Authentication → Sign In / Providers → Email →* "Allow new users to sign up" off. (A stranger who signed up would still have no access, but there's no reason to allow it.)
4. **Add staff accounts:** *Authentication → Users → Add user → Create new user*, with an email and a strong password, and tick auto-confirm. Then, in the SQL Editor:
   ```sql
   insert into public.staff (user_id, name)
   select id, 'Full name' from auth.users where email = 'staff@example.com';
   ```
   To remove someone's admin access, delete their row from `staff` (or the user).
5. **Connect the site.** Copy the project URL and the publishable key (*Project Settings → API Keys*) into:
   - `.env.local` for local development (copy `.env.example`), and
   - Cloudflare: *Workers & Pages → madzo-real-estate → Settings → Variables and secrets*, as plain-text variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production (and Preview, if previews should use the database too).
   Then redeploy (push to `main`, or *Deployments → Retry deployment*). The build log ends with "pre-rendered from Supabase".
6. **Rebuild when listings change:** in Cloudflare, *Settings → Builds → Deploy hooks → Add deploy hook* (branch `main`) and copy its URL. In Supabase, *Database → Webhooks → Create a new hook* on the `properties` table for insert, update and delete, of type HTTP Request, method POST, to that URL. Each listing change then republishes the site within a minute or two. Do the same for `locations`, `property_types` and `testimonials` if you want their changes to appear without waiting for the next listing edit.

### Changing the schema later

Add a new file to `supabase/migrations/` (named `<timestamp>_<what>.sql`) rather than editing the existing one, then run it in the SQL Editor or with `npx supabase db push`. Keep `src/services/supabase.ts` (column mapping) and `src/types.ts` in step.

## Deploying to Cloudflare Pages

The site is live on Cloudflare Pages at **https://madzo-real-estate.pages.dev**. It is static files only, with no server code. Pages reads these files from the build:

- `public/_redirects`: `/admin` and `/admin/*` get the app shell (`spa.html`).
- `public/_headers`: build files in `/assets/` are cached for a year (their names change on every build); every page refuses to be framed by other sites and switches off unused browser features (camera, microphone, location, payments).
- `dist/404.html`: served with a 404 status for unknown URLs.
- `.node-version`: the Node version Cloudflare's build servers use.

Pages serves `about.html` at `/about`, and redirects `/about.html` and `/about/` to `/about`.

**Automatic deploys from GitHub (current setup).** The Pages project `madzo-real-estate` is connected to this repository. Every push to `main` builds and publishes the site, usually within a minute. Its build settings (*Workers & Pages → madzo-real-estate → Settings → Build*) should be:

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(empty)* |

Pushes to other branches get their own preview address (`<branch>.madzo-real-estate.pages.dev`).

**Deploying from your computer instead.** Run `npx wrangler login` once, then `npm run deploy`. This builds the site and uploads `dist/` to the same Pages project.

**`wrangler.jsonc`** configures an earlier copy of the site that runs as a Cloudflare Worker (`madzo-real-estate.<account>.workers.dev`). Pages ignores this file. If that Worker is deleted in the dashboard, delete `wrangler.jsonc` too.

## Replace before launch

| Placeholder | Where |
|---|---|
| Phone, WhatsApp number, email, office hours | `src/config/site.ts` → `contact` |
| Custom domain, once you have one (canonical URLs, sitemap, share links) | `src/config/site.ts` → `url` (now `https://madzo-real-estate.pages.dev`) |
| Office coordinates (currently approximate Bofa) | `src/config/site.ts` → `office` |
| EARB registration number | `src/config/site.ts` → `earbRegistration` |
| Social profile URLs (currently `#`, shown as "coming soon") | `src/config/site.ts` → `social` |
| Demo data → Supabase, with real staff accounts | See [Supabase backend](#supabase-backend) |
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

1. **Connect Supabase:** follow the [first-time setup](#first-time-setup) above. The code, schema and security rules are done.
2. **Enquiry notifications:** a Supabase Edge Function (or Resend/Postmark) that emails the office and sends an auto-reply when an enquiry row is inserted.
3. **Image hosting:** Supabase Storage or Cloudinary for MADZO's own photography, with real uploads in the Sell form and the admin image manager.
4. **Spam protection for enquiry forms:** the forms have a hidden honeypot field, and the database caps field lengths, but nothing limits how often someone can submit. If spam arrives, add Cloudflare Turnstile, checked in a Supabase Edge Function that inserts the enquiry.
5. **Domain:** in the Cloudflare dashboard, open the Pages project and go to *Custom domains → Set up a custom domain*. Then set `site.url` in `src/config/site.ts` to the new domain and push, which updates canonical links, the sitemap and robots.txt.
6. **Analytics:** Google Analytics 4 or Plausible. Add a cookie notice if analytics cookies are used, and update the privacy policy first.

## Known limitations

- In demo mode, data lives in each visitor's browser (localStorage), and admin edits are visible only in the browser that made them. Demo authentication is not secure.
- With Supabase, a pre-rendered page shows its build-time content and then quietly updates if the database has changed since. The deploy hook keeps that gap short.
- The admin has no "forgot password" link yet. Reset a staff password from the Supabase dashboard (*Authentication → Users*).
- Photos chosen in the Sell form are previewed locally and are not uploaded.
- Mobile Lighthouse performance (median of 3 runs, simulated slow 4G): home 98, services 99, about 95, contact 95, property management 94, sell 92, properties 85, listing pages 86. Accessibility, Best Practices and SEO score 100. The two listing views are held back by large hero photos loaded from Unsplash; serving MADZO's own photos from an image CDN at the sizes used would close most of the gap.
- Map pins are offset demo positions, labelled as such on every map.

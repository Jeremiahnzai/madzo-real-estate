# MADZO Real Estate — website

Premium coastal real estate website for MADZO Real Estate, Bofa, Kilifi, Kenya.
Vite + React + TypeScript + Tailwind CSS. A frontend-only preview: data is stored in the browser (localStorage) behind a single service module, ready to be swapped for a real backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # generates sitemap/robots, type-checks, builds to dist/
npm run preview    # serves the production build
```

**Admin:** `/admin` — demo login `admin@madzo.demo` / `madzo-demo-2026` (set in `src/config/site.ts`).
This is demo authentication only; the credentials ship in the client bundle.

## Structure

```
public/                 favicon, logo-light/dark SVGs, robots.txt + sitemap.xml (generated), SPA fallbacks
scripts/                generate-sitemap.mjs (runs before every build)
src/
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

## Replace before launch

| Placeholder | Where |
|---|---|
| Phone, WhatsApp number, email, office hours | `src/config/site.ts` → `contact` |
| Production domain (canonical URLs, sitemap, share links) | `src/config/site.ts` → `url` |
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
4. **Pre-rendering:** add static pre-rendering (e.g. `vite-react-ssg`) so pages ship as HTML. This is the main lever for mobile Lighthouse performance and for search engines that do not run JavaScript.
5. **Hosting and domain:** Vercel or Netlify (SPA fallbacks are already included: `vercel.json`, `public/_redirects`). Point the domain, then update `site.url`.
6. **Analytics:** Google Analytics 4 or Plausible. Add a cookie notice if analytics cookies are used, and update the privacy policy first.

## Known limitations

- Data lives in each visitor's browser (localStorage). Admin edits are visible only in the browser that made them until a backend is connected.
- Demo authentication is not secure.
- Photos chosen in the Sell form are previewed locally and are not uploaded.
- Sitemap listing URLs come from the seed file; once listings live in a database, generate them from the API.
- Mobile Lighthouse performance is in the 70s–80s on throttled simulation, because pages render client-side. Desktop scores about 88–98. Accessibility, Best Practices and SEO score 100. Pre-rendering (above) is the fix.
- Map pins are offset demo positions, labelled as such on every map.

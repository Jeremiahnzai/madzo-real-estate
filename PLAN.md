# MADZO Real Estate — Build Plan

## Stack
Vite 8 + React 18 + TypeScript · Tailwind CSS (tokens in `tailwind.config.js`) · React Router 7 · react-hook-form + zod 4 · Leaflet/react-leaflet (OSM tiles) · react-helmet-async · lucide-react · Supabase (Postgres, Auth; `@supabase/postgrest-js` for public reads, `@supabase/supabase-js` in the admin only).

## Routes
| Route | Page |
|---|---|
| `/` | Home (hero + search, trust strip, featured, about teaser, services, locations, why MADZO, management CTA, testimonials, contact) |
| `/properties` | Listings; filters synced to URL (`q, location, type, purpose, status, minPrice, maxPrice, sort, view`) |
| `/properties/:slug` | Detail: gallery + lightbox, facts, description, features, amenities, highlights, map, sticky enquiry |
| `/sell` | Why list, 3 steps, listing form with photo preview |
| `/property-management` | Intro, 8 service blocks, 4 steps, FAQ, management form |
| `/services` | 10 services with "Get in touch" → `/contact?service=…` |
| `/about` | Story, mission, values, why MADZO, placeholder team, international investors note |
| `/contact` | Details, hours, form (`?service=` / `?property=` preselect), office map |
| `/privacy`, `/terms` | Placeholder legal pages |
| `/admin/*` | Demo-auth admin (lazy chunk): overview, properties CRUD, enquiries, testimonials, locations & categories |
| `*` | 404 |

## Components
- Layout: `Header` (transparent → solid at 80px, Properties dropdown, full-screen mobile menu with focus trap), `DemoBanner`, `Footer`, `WhatsAppFloat`, `ScrollToTop`.
- UI: `Logo`, `SmartImage` (srcset, lazy, fallback), `Reveal`, `Seo`, `PageHero`, `SectionHeading`, `StatusBadge`/`DemoTag`, `Breadcrumbs`, `Accordion`.
- Property: `PropertyCard`, `HeroSearch`, `Gallery` + `Lightbox`.
- Maps (lazy chunk): `PinMap`, `PropertiesMap`.
- Forms: `PropertyEnquiryForm`, `ContactForm`, `ManagementForm`, `ListingForm` (+ shared fields, consent, honeypot).

## Data model
`src/types.ts` — `Property`, `LocationInfo`, `PropertyTypeInfo`, `Enquiry`, `Testimonial`, `ServiceInfo`.

## Data layer
`src/services/api.ts` is the only module components use for data. It forwards each call to one of two backends with the same exports (TypeScript checks they match), chosen at build time in `src/services/config.ts`:
- `supabase.ts`: when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set. Tables `properties`, `locations`, `property_types`, `testimonials`, `enquiries`, `staff` (`supabase/migrations/`). Row-level security: public read of content, anonymous insert-only enquiries (column grants stop visitors setting status or dates), writes and enquiry reads only for users in `staff` (`is_staff()`). Locations and categories are saved as whole lists through `replace_locations` / `replace_property_types` (one transaction each).
- `local.ts`: demo mode. Seed data from `src/data/*`, changes in `localStorage` (`madzo:v1:*`), demo admin login.

Pure helpers shared by both (filtering, references, slugs, stats) are in `shared.ts`. Mutations emit a `madzo:data-changed` event so open views refresh. The admin shell shows any failed action (unhandled rejection) in an alert.

## Rendering
Public pages are pre-rendered at build time (`src/entry-server.tsx` + `scripts/prerender.mjs`, React streaming SSR waiting for all lazy routes and data) and hydrated in the browser (`src/main.tsx`). The same step writes `sitemap.xml` and `robots.txt` from the rendered routes, and fails the build if any page's data failed to load. `useAsync` takes a cache key: at build time it suspends until the data is in and records it; the page embeds that snapshot so hydration matches, then refreshes from storage quietly. `/admin` and unknown URLs boot from the plain app shell.

## Config
- `src/config/site.ts` — every unconfirmed business detail (placeholders).
- `src/config/media.ts` — page imagery.

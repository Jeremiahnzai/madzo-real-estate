# MADZO Real Estate — Build Plan

## Stack
Vite 8 + React 18 + TypeScript · Tailwind CSS (tokens in `tailwind.config.js`) · React Router 7 · react-hook-form + zod 4 · Leaflet/react-leaflet (OSM tiles) · react-helmet-async · lucide-react.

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
`src/services/api.ts` is the only module that touches data. It reads seed data from `src/data/*` and persists to `localStorage` (`madzo:v1:*`). It emits a `madzo:data-changed` event so open views refresh. Swap the function bodies for a real backend later.

## Rendering
Public pages are pre-rendered at build time (`src/entry-server.tsx` + `scripts/prerender.mjs`, React streaming SSR waiting for all lazy routes and data) and hydrated in the browser (`src/main.tsx`). `useAsync` takes a cache key: at build time it suspends until the data is in and records it; the page embeds that snapshot so hydration matches, then refreshes from storage quietly. `/admin` and unknown URLs boot from the plain app shell.

## Config
- `src/config/site.ts` — every unconfirmed business detail (placeholders).
- `src/config/media.ts` — page imagery.

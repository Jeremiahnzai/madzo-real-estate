/**
 * MADZO data service — the ONLY module that knows where data lives.
 *
 * Today it reads seed data from src/data and persists changes (enquiries,
 * admin edits) in localStorage. To move to a real backend (Supabase,
 * Firebase, a Node/Postgres API), rewrite the functions in this file and
 * keep their signatures. No component imports seed data directly.
 */
import type {
  Enquiry,
  EnquiryStatus,
  LocationInfo,
  NewEnquiry,
  Property,
  PropertyFilters,
  PropertyTypeInfo,
  ServiceInfo,
  Testimonial,
} from '@/types';
import { seedProperties } from '@/data/properties';
import { seedLocations, seedPropertyTypes, seedTestimonials } from '@/data/taxonomy';
import { services as seedServices } from '@/data/services';
import { site } from '@/config/site';

const KEYS = {
  properties: 'madzo:v1:properties',
  enquiries: 'madzo:v1:enquiries',
  testimonials: 'madzo:v1:testimonials',
  locations: 'madzo:v1:locations',
  types: 'madzo:v1:types',
  session: 'madzo:v1:admin-session',
} as const;

/** Fired on window whenever stored data changes, so open views can refresh. */
export const DATA_CHANGED_EVENT = 'madzo:data-changed';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT, { detail: { key } }));
}

/** Simulates network latency so loading states are exercised, as with a real backend. */
const latency = (ms = 120) => new Promise((r) => setTimeout(r, ms));

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');

const refCode = (prefix: string) => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) code += alphabet[b % alphabet.length];
  return `${prefix}-${code}`;
};

// ─── Properties ──────────────────────────────────────────────────────────────

const allProperties = () => read<Property[]>(KEYS.properties, seedProperties);

export function applyFilters(list: Property[], f: PropertyFilters): Property[] {
  const q = f.q?.trim().toLowerCase();
  let out = list.filter((p) => {
    if (f.purpose && p.purpose !== f.purpose) return false;
    if (f.location && p.location.toLowerCase() !== f.location.toLowerCase()) return false;
    if (f.type && p.type !== f.type) return false;
    if (f.status && p.status !== f.status) return false;
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (q) {
      const hay = [p.title, p.id, p.location, p.area, p.summary, p.type].join(' ').toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
  const sort = f.sort ?? 'newest';
  out = [...out].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    return b.dateAdded.localeCompare(a.dateAdded);
  });
  return out;
}

export async function getProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  await latency();
  return applyFilters(allProperties(), filters);
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  await latency();
  const list = allProperties();
  const featured = applyFilters(
    list.filter((p) => p.featured),
    { sort: 'newest' },
  );
  // Available listings first, so the homepage leads with what can be bought or rented.
  featured.sort((a, b) => Number(b.status === 'available') - Number(a.status === 'available'));
  return featured.slice(0, limit);
}

export async function getProperty(slug: string): Promise<Property | null> {
  await latency(80);
  return allProperties().find((p) => p.slug === slug) ?? null;
}

export async function getPropertyById(id: string): Promise<Property | null> {
  await latency(40);
  return allProperties().find((p) => p.id === id) ?? null;
}

export async function getSimilarProperties(p: Property, limit = 3): Promise<Property[]> {
  await latency(60);
  return allProperties()
    .filter((x) => x.id !== p.id)
    .map((x) => ({
      x,
      score:
        (x.location === p.location ? 3 : 0) +
        (x.type === p.type ? 2 : 0) +
        (x.purpose === p.purpose ? 1 : 0) +
        (x.status === 'available' ? 1 : 0),
    }))
    .filter((r) => r.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.x);
}

/** Lightweight list for dropdowns (e.g. "property of interest"). */
export async function getPropertyOptions(): Promise<{ id: string; title: string; location: string }[]> {
  await latency(40);
  return applyFilters(allProperties(), { sort: 'newest' }).map((p) => ({ id: p.id, title: p.title, location: p.location }));
}

function uniqueSlug(base: string, list: Property[], ignoreId?: string) {
  let slug = slugify(base) || 'property';
  let n = 2;
  while (list.some((p) => p.slug === slug && p.id !== ignoreId)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

function nextReference(location: string, list: Property[]) {
  const code = (location.replace(/[^a-z]/gi, '').slice(0, 3) || 'GEN').toUpperCase();
  const nums = list
    .filter((p) => p.id.startsWith(`MZ-${code}-`))
    .map((p) => parseInt(p.id.split('-')[2] ?? '0', 10))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `MZ-${code}-${String(next).padStart(3, '0')}`;
}

export type PropertyInput = Omit<Property, 'id' | 'slug' | 'dateAdded'> & { slug?: string; dateAdded?: string };

export async function createProperty(input: PropertyInput): Promise<Property> {
  await latency();
  const list = allProperties();
  const property: Property = {
    ...input,
    id: nextReference(input.location, list),
    slug: uniqueSlug(input.slug || `${input.title} ${input.location}`, list),
    dateAdded: input.dateAdded || new Date().toISOString().slice(0, 10),
  };
  write(KEYS.properties, [property, ...list]);
  return property;
}

export async function updateProperty(id: string, patch: Partial<Property>): Promise<Property> {
  await latency();
  const list = allProperties();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Property ${id} not found`);
  const merged: Property = { ...list[idx], ...patch, id };
  if (patch.slug !== undefined) merged.slug = uniqueSlug(patch.slug || merged.title, list, id);
  list[idx] = merged;
  write(KEYS.properties, list);
  return merged;
}

export async function deleteProperty(id: string): Promise<void> {
  await latency();
  write(
    KEYS.properties,
    allProperties().filter((p) => p.id !== id),
  );
}

// ─── Locations & categories ──────────────────────────────────────────────────

export async function getLocations(): Promise<LocationInfo[]> {
  await latency(40);
  return read(KEYS.locations, seedLocations);
}

export async function saveLocations(list: LocationInfo[]): Promise<void> {
  await latency();
  write(
    KEYS.locations,
    list.map((l) => ({ ...l, slug: slugify(l.slug || l.name) })),
  );
}

export async function getPropertyTypes(): Promise<PropertyTypeInfo[]> {
  await latency(40);
  return read(KEYS.types, seedPropertyTypes);
}

export async function savePropertyTypes(list: PropertyTypeInfo[]): Promise<void> {
  await latency();
  write(
    KEYS.types,
    list.map((t) => ({ ...t, value: slugify(t.value || t.label) })),
  );
}

// ─── Services (static content today; could come from a CMS later) ────────────

export async function getServices(): Promise<ServiceInfo[]> {
  return seedServices;
}

// ─── Enquiries ───────────────────────────────────────────────────────────────

const allEnquiries = () => read<Enquiry[]>(KEYS.enquiries, []);

export async function createEnquiry(input: NewEnquiry): Promise<Enquiry> {
  await latency(500);
  const enquiry: Enquiry = {
    ...input,
    id: refCode(input.kind === 'management' ? 'MGT' : input.kind === 'listing' ? 'LST' : 'ENQ'),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  write(KEYS.enquiries, [enquiry, ...allEnquiries()]);
  // Future backend: send a notification email to the office inbox here.
  return enquiry;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  await latency(60);
  return allEnquiries().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await latency(60);
  write(
    KEYS.enquiries,
    allEnquiries().map((e) => (e.id === id ? { ...e, status } : e)),
  );
}

export async function deleteEnquiry(id: string): Promise<void> {
  await latency(60);
  write(
    KEYS.enquiries,
    allEnquiries().filter((e) => e.id !== id),
  );
}

// ─── Testimonials ────────────────────────────────────────────────────────────

const allTestimonials = () => read<Testimonial[]>(KEYS.testimonials, seedTestimonials);

export async function getTestimonials(): Promise<Testimonial[]> {
  await latency(40);
  return allTestimonials();
}

export async function saveTestimonial(t: Omit<Testimonial, 'id'> & { id?: string }): Promise<Testimonial> {
  await latency();
  const list = allTestimonials();
  if (t.id) {
    const updated = { ...(t as Testimonial) };
    write(
      KEYS.testimonials,
      list.map((x) => (x.id === t.id ? updated : x)),
    );
    return updated;
  }
  const created: Testimonial = { ...t, id: refCode('T') };
  write(KEYS.testimonials, [...list, created]);
  return created;
}

export async function deleteTestimonial(id: string): Promise<void> {
  await latency();
  write(
    KEYS.testimonials,
    allTestimonials().filter((t) => t.id !== id),
  );
}

// ─── Admin: stats, reset, demo session ───────────────────────────────────────

export async function getDashboardStats() {
  await latency(60);
  const props = allProperties();
  const enq = allEnquiries();
  const by = <T extends string>(arr: { status: T }[], s: T) => arr.filter((x) => x.status === s).length;
  return {
    properties: {
      total: props.length,
      available: by(props, 'available'),
      underOffer: by(props, 'under-offer'),
      sold: by(props, 'sold'),
      let: by(props, 'let'),
      featured: props.filter((p) => p.featured).length,
    },
    enquiries: {
      total: enq.length,
      new: enq.filter((e) => e.status === 'new').length,
      management: enq.filter((e) => e.kind === 'management').length,
      managementNew: enq.filter((e) => e.kind === 'management' && e.status === 'new').length,
      listings: enq.filter((e) => e.kind === 'listing').length,
    },
  };
}

/** Clears every local change and restores the seed data. Enquiries are removed. */
export async function resetDemoData(): Promise<void> {
  await latency();
  for (const key of [KEYS.properties, KEYS.enquiries, KEYS.testimonials, KEYS.locations, KEYS.types]) {
    localStorage.removeItem(key);
  }
  window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT, { detail: { key: '*' } }));
}

/**
 * DEMO AUTHENTICATION ONLY. Credentials are visible in the client bundle.
 * Replace with real auth (e.g. Supabase Auth + row-level security) before going live.
 */
export async function adminLogin(email: string, password: string): Promise<boolean> {
  await latency(400);
  const ok = email.trim().toLowerCase() === site.demoAdmin.email && password === site.demoAdmin.password;
  if (ok) sessionStorage.setItem(KEYS.session, JSON.stringify({ email, at: Date.now() }));
  return ok;
}

export function adminLogout() {
  sessionStorage.removeItem(KEYS.session);
}

export function isAdminAuthenticated() {
  return Boolean(sessionStorage.getItem(KEYS.session));
}

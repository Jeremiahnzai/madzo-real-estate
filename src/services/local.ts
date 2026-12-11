/**
 * Demo backend: seed data from src/data, with changes (enquiries, admin edits)
 * kept in this browser's localStorage. Used when Supabase isn't configured.
 * Load it only through src/services/api.ts.
 */
import type { Enquiry, EnquiryStatus, LocationInfo, NewEnquiry, Property, PropertyFilters, PropertyTypeInfo, ServiceInfo, Testimonial } from '@/types';
import { seedProperties } from '@/data/properties';
import { seedLocations, seedPropertyTypes, seedTestimonials } from '@/data/taxonomy';
import { services as seedServices } from '@/data/services';
import { site } from '@/config/site';
import {
  applyFilters,
  dashboardStats,
  emitDataChanged,
  enquiryPrefix,
  nextReference,
  pickFeatured,
  rankSimilar,
  refCode,
  slugify,
  uniqueSlug,
  type PropertyInput,
} from './shared';
import type { LoginResult } from './shared';

const KEYS = {
  properties: 'madzo:v1:properties',
  enquiries: 'madzo:v1:enquiries',
  testimonials: 'madzo:v1:testimonials',
  locations: 'madzo:v1:locations',
  types: 'madzo:v1:types',
  session: 'madzo:v1:admin-session',
} as const;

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
  emitDataChanged(key);
}

/** Simulates network latency so loading states are exercised, as with a real backend. */
const latency = (ms = 120) => new Promise((r) => setTimeout(r, ms));

// ─── Properties ──────────────────────────────────────────────────────────────

const allProperties = () => read<Property[]>(KEYS.properties, seedProperties);

export async function getProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  await latency();
  return applyFilters(allProperties(), filters);
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  await latency();
  return pickFeatured(allProperties(), limit);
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
  return rankSimilar(p, allProperties(), limit);
}

export async function getPropertyOptions(): Promise<{ id: string; title: string; location: string }[]> {
  await latency(40);
  return applyFilters(allProperties(), { sort: 'newest' }).map((p) => ({ id: p.id, title: p.title, location: p.location }));
}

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

export async function getServices(): Promise<ServiceInfo[]> {
  return seedServices;
}

// ─── Enquiries ───────────────────────────────────────────────────────────────

const allEnquiries = () => read<Enquiry[]>(KEYS.enquiries, []);

export async function createEnquiry(input: NewEnquiry): Promise<Enquiry> {
  await latency(500);
  const enquiry: Enquiry = { ...input, id: refCode(enquiryPrefix(input.kind)), status: 'new', createdAt: new Date().toISOString() };
  write(KEYS.enquiries, [enquiry, ...allEnquiries()]);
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

// ─── Admin ───────────────────────────────────────────────────────────────────

export async function getDashboardStats() {
  await latency(60);
  return dashboardStats(allProperties(), allEnquiries());
}

/** Clears every local change and restores the seed data. Enquiries are removed. */
export async function resetDemoData(): Promise<void> {
  await latency();
  for (const key of [KEYS.properties, KEYS.enquiries, KEYS.testimonials, KEYS.locations, KEYS.types]) {
    localStorage.removeItem(key);
  }
  emitDataChanged('*');
}

/** DEMO AUTHENTICATION ONLY. The credentials are in the client bundle. */
export async function adminLogin(email: string, password: string): Promise<LoginResult> {
  await latency(400);
  const ok = email.trim().toLowerCase() === site.demoAdmin.email && password === site.demoAdmin.password;
  if (!ok) return { ok: false, message: 'Those details did not match. Please try again.' };
  sessionStorage.setItem(KEYS.session, JSON.stringify({ email, at: Date.now() }));
  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  sessionStorage.removeItem(KEYS.session);
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  try {
    const raw = sessionStorage.getItem(KEYS.session);
    return raw ? { email: (JSON.parse(raw) as { email: string }).email } : null;
  } catch {
    return null;
  }
}

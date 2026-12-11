/**
 * Supabase backend. Load it only through src/services/api.ts.
 *
 * Public pages read through a small PostgREST client using the publishable key
 * (the `anon` role). The admin dashboard loads the full Supabase client, signs
 * in with Supabase Auth, and writes as a staff member. Row-level security in
 * supabase/migrations decides what each role may do; nothing here is trusted.
 *
 * Listings are filtered and sorted in the browser after one query, exactly as
 * in demo mode. That is fine for a few hundred listings; move the filters into
 * the query if the catalogue grows well beyond that.
 */
import { PostgrestClient } from '@supabase/postgrest-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Enquiry, EnquiryStatus, LocationInfo, NewEnquiry, Property, PropertyFilters, PropertyTypeInfo, ServiceInfo, Testimonial } from '@/types';
import { services as staticServices } from '@/data/services';
import { supabaseConfig } from './config';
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
  type LoginResult,
  type PropertyInput,
} from './shared';

if (!supabaseConfig) throw new Error('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
const { url, key } = supabaseConfig;

// New-format keys (sb_publishable_…) go only in the apikey header; legacy anon JWTs also as a bearer token.
const publicDb = new PostgrestClient(`${url}/rest/v1`, {
  headers: key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` },
});

let authClient: Promise<SupabaseClient> | undefined;
/** The full Supabase client (auth + signed-in queries). Loaded on first use, i.e. only in the admin. */
function staffDb(): Promise<SupabaseClient> {
  authClient ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, {
      auth: { storageKey: 'madzo-admin-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    }),
  );
  return authClient;
}

type DbError = { message: string; code?: string } | null;

function check(error: DbError, what: string) {
  if (!error) return;
  // 42501: blocked by row-level security or a missing grant.
  if (error.code === '42501') throw new Error(`You don't have permission to ${what}. Sign in again with a staff account.`);
  throw new Error(`Could not ${what}: ${error.message}`);
}

function must<T>({ data, error }: { data: T | null; error: DbError }, what: string): T {
  check(error, what);
  if (data === null) throw new Error(`Could not ${what}: no data returned.`);
  return data;
}

// ─── Properties ──────────────────────────────────────────────────────────────

type PropertyRow = {
  id: string;
  slug: string;
  title: string;
  purpose: Property['purpose'];
  type: string;
  location: string;
  area: string;
  price: number;
  price_label: string | null;
  land_size: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  built_up_area: string | null;
  status: Property['status'];
  featured: boolean;
  date_added: string;
  summary: string;
  description: string;
  features: string[];
  amenities: Property['amenities'];
  investment_highlights: string[];
  images: string[];
  lat: number;
  lng: number;
  is_demo: boolean;
};

const PROPERTY_COLUMNS =
  'id,slug,title,purpose,type,location,area,price,price_label,land_size,bedrooms,bathrooms,built_up_area,status,featured,' +
  'date_added,summary,description,features,amenities,investment_highlights,images,lat,lng,is_demo';

const opt = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

function fromRow(r: PropertyRow): Property {
  const p: Property = {
    id: r.id,
    slug: r.slug,
    title: r.title,
    purpose: r.purpose,
    type: r.type,
    location: r.location,
    area: r.area,
    price: Number(r.price),
    priceLabel: opt(r.price_label),
    landSize: opt(r.land_size),
    bedrooms: opt(r.bedrooms),
    bathrooms: opt(r.bathrooms),
    builtUpArea: opt(r.built_up_area),
    status: r.status,
    featured: r.featured,
    dateAdded: r.date_added,
    summary: r.summary,
    description: r.description,
    features: r.features,
    amenities: r.amenities,
    investmentHighlights: r.investment_highlights,
    images: r.images,
    coords: { lat: r.lat, lng: r.lng },
    isDemo: r.is_demo,
  };
  // Drop absent optional fields so the object matches the demo data's shape (and the pre-rendered snapshot).
  for (const k of Object.keys(p) as (keyof Property)[]) if (p[k] === undefined) delete p[k];
  return p;
}

/** Only the fields present in `p` are written; an optional field set to undefined is cleared. */
function toRow(p: Partial<Property>): Partial<PropertyRow> {
  const row: Partial<PropertyRow> = {};
  const has = (k: keyof Property) => Object.prototype.hasOwnProperty.call(p, k);
  if (has('slug')) row.slug = p.slug;
  if (has('title')) row.title = p.title;
  if (has('purpose')) row.purpose = p.purpose;
  if (has('type')) row.type = p.type;
  if (has('location')) row.location = p.location;
  if (has('area')) row.area = p.area ?? '';
  if (has('price')) row.price = p.price;
  if (has('priceLabel')) row.price_label = p.priceLabel || null;
  if (has('landSize')) row.land_size = p.landSize || null;
  if (has('bedrooms')) row.bedrooms = p.bedrooms ?? null;
  if (has('bathrooms')) row.bathrooms = p.bathrooms ?? null;
  if (has('builtUpArea')) row.built_up_area = p.builtUpArea || null;
  if (has('status')) row.status = p.status;
  if (has('featured')) row.featured = p.featured;
  if (has('dateAdded')) row.date_added = p.dateAdded;
  if (has('summary')) row.summary = p.summary ?? '';
  if (has('description')) row.description = p.description ?? '';
  if (has('features')) row.features = p.features ?? [];
  if (has('amenities')) row.amenities = p.amenities ?? [];
  if (has('investmentHighlights')) row.investment_highlights = p.investmentHighlights ?? [];
  if (has('images')) row.images = p.images ?? [];
  if (has('coords') && p.coords) {
    row.lat = p.coords.lat;
    row.lng = p.coords.lng;
  }
  if (has('isDemo')) row.is_demo = p.isDemo;
  return row;
}

async function allProperties(): Promise<Property[]> {
  const rows = must(await publicDb.from('properties').select(PROPERTY_COLUMNS).overrideTypes<PropertyRow[], { merge: false }>(), 'load listings');
  return rows.map(fromRow);
}

/** Every reference and slug, to pick new unique ones. */
async function propertyRefs(db: SupabaseClient) {
  return must(await db.from('properties').select('id,slug').overrideTypes<{ id: string; slug: string }[], { merge: false }>(), 'load listing references');
}

export async function getProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  return applyFilters(await allProperties(), filters);
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  const rows = must(await publicDb.from('properties').select(PROPERTY_COLUMNS).eq('featured', true).overrideTypes<PropertyRow[], { merge: false }>(), 'load featured listings');
  return pickFeatured(rows.map(fromRow), limit);
}

export async function getProperty(slug: string): Promise<Property | null> {
  const { data, error } = await publicDb.from('properties').select(PROPERTY_COLUMNS).eq('slug', slug).maybeSingle().overrideTypes<PropertyRow, { merge: false }>();
  if (error) throw new Error(`Could not load this listing: ${error.message}`);
  return data ? fromRow(data) : null;
}

export async function getPropertyById(id: string): Promise<Property | null> {
  const { data, error } = await publicDb.from('properties').select(PROPERTY_COLUMNS).eq('id', id).maybeSingle().overrideTypes<PropertyRow, { merge: false }>();
  if (error) throw new Error(`Could not load this listing: ${error.message}`);
  return data ? fromRow(data) : null;
}

export async function getSimilarProperties(p: Property, limit = 3): Promise<Property[]> {
  return rankSimilar(p, await allProperties(), limit);
}

export async function getPropertyOptions(): Promise<{ id: string; title: string; location: string }[]> {
  const rows = must(
    await publicDb.from('properties').select('id,title,location').order('date_added', { ascending: false }).overrideTypes<{ id: string; title: string; location: string }[], { merge: false }>(),
    'load listings',
  );
  return rows;
}

export async function createProperty(input: PropertyInput): Promise<Property> {
  const db = await staffDb();
  const refs = await propertyRefs(db);
  const property: Property = {
    ...input,
    id: nextReference(input.location, refs),
    slug: uniqueSlug(input.slug || `${input.title} ${input.location}`, refs),
    dateAdded: input.dateAdded || new Date().toISOString().slice(0, 10),
  };
  const rows = must(
    await db
      .from('properties')
      .insert({ id: property.id, ...toRow(property) })
      .select(PROPERTY_COLUMNS)
      .overrideTypes<PropertyRow[], { merge: false }>(),
    'add the listing',
  );
  emitDataChanged('properties');
  return fromRow(rows[0]);
}

export async function updateProperty(id: string, patch: Partial<Property>): Promise<Property> {
  const db = await staffDb();
  const changes = { ...patch };
  delete changes.id;
  if (changes.slug !== undefined) changes.slug = uniqueSlug(changes.slug || changes.title || id, await propertyRefs(db), id);
  const { data, error } = await db.from('properties').update(toRow(changes)).eq('id', id).select(PROPERTY_COLUMNS).overrideTypes<PropertyRow[], { merge: false }>();
  const rows = must({ data, error }, 'save the listing');
  if (!rows.length) throw new Error(`Could not save listing ${id}: it no longer exists, or you don't have permission.`);
  emitDataChanged('properties');
  return fromRow(rows[0]);
}

export async function deleteProperty(id: string): Promise<void> {
  const db = await staffDb();
  const rows = must(await db.from('properties').delete().eq('id', id).select('id'), 'delete the listing');
  if (!rows.length) throw new Error(`Could not delete listing ${id}: it no longer exists, or you don't have permission.`);
  emitDataChanged('properties');
}

// ─── Locations & categories ──────────────────────────────────────────────────

type LocationRow = LocationInfo & { position: number };
type TypeRow = PropertyTypeInfo & { position: number };

export async function getLocations(): Promise<LocationInfo[]> {
  const rows = must(await publicDb.from('locations').select('name,slug,image,description,suits').order('position').overrideTypes<LocationRow[], { merge: false }>(), 'load locations');
  return rows.map(({ name, slug, image, description, suits }) => ({ name, slug, image, description, suits }));
}

export async function saveLocations(list: LocationInfo[]): Promise<void> {
  const db = await staffDb();
  const items = list.map((l) => ({ ...l, slug: slugify(l.slug || l.name) }));
  check((await db.rpc('replace_locations', { items })).error, 'save locations');
  emitDataChanged('locations');
}

export async function getPropertyTypes(): Promise<PropertyTypeInfo[]> {
  const rows = must(await publicDb.from('property_types').select('value,label').order('position').overrideTypes<TypeRow[], { merge: false }>(), 'load categories');
  return rows.map(({ value, label }) => ({ value, label }));
}

export async function savePropertyTypes(list: PropertyTypeInfo[]): Promise<void> {
  const db = await staffDb();
  const items = list.map((t) => ({ ...t, value: slugify(t.value || t.label) }));
  check((await db.rpc('replace_property_types', { items })).error, 'save categories');
  emitDataChanged('types');
}

/** Service descriptions are site copy, kept in src/data/services.ts rather than the database. */
export async function getServices(): Promise<ServiceInfo[]> {
  return staticServices;
}

// ─── Enquiries ───────────────────────────────────────────────────────────────

type EnquiryRow = {
  id: string;
  kind: Enquiry['kind'];
  status: EnquiryStatus;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  service: string | null;
  property_id: string | null;
  property_title: string | null;
  details: Record<string, string> | null;
};

function enquiryFromRow(r: EnquiryRow): Enquiry {
  const e: Enquiry = {
    id: r.id,
    kind: r.kind,
    status: r.status,
    createdAt: r.created_at,
    name: r.name,
    email: r.email,
    phone: r.phone,
    message: opt(r.message),
    service: opt(r.service),
    propertyId: opt(r.property_id),
    propertyTitle: opt(r.property_title),
    details: opt(r.details),
  };
  for (const k of Object.keys(e) as (keyof Enquiry)[]) if (e[k] === undefined) delete e[k];
  return e;
}

/** Visitors can add enquiries but not read them back, so the reference is chosen here. */
export async function createEnquiry(input: NewEnquiry): Promise<Enquiry> {
  for (let attempt = 0; ; attempt++) {
    const id = refCode(enquiryPrefix(input.kind));
    const { error } = await publicDb.from('enquiries').insert({
      id,
      kind: input.kind,
      name: input.name,
      email: input.email,
      phone: input.phone,
      message: input.message || null,
      service: input.service || null,
      property_id: input.propertyId || null,
      property_title: input.propertyTitle || null,
      details: input.details && Object.keys(input.details).length ? input.details : null,
    });
    // 23505: that reference is taken (about a one-in-a-billion chance). Pick another.
    if (error?.code === '23505' && attempt < 2) continue;
    check(error, 'send the enquiry');
    emitDataChanged('enquiries');
    return { ...input, id, status: 'new', createdAt: new Date().toISOString() };
  }
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const db = await staffDb();
  const rows = must(await db.from('enquiries').select('*').order('created_at', { ascending: false }).overrideTypes<EnquiryRow[], { merge: false }>(), 'load enquiries');
  return rows.map(enquiryFromRow);
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  const db = await staffDb();
  const rows = must(await db.from('enquiries').update({ status }).eq('id', id).select('id'), 'update the enquiry');
  if (!rows.length) throw new Error(`Could not update enquiry ${id}.`);
  emitDataChanged('enquiries');
}

export async function deleteEnquiry(id: string): Promise<void> {
  const db = await staffDb();
  const rows = must(await db.from('enquiries').delete().eq('id', id).select('id'), 'delete the enquiry');
  if (!rows.length) throw new Error(`Could not delete enquiry ${id}.`);
  emitDataChanged('enquiries');
}

// ─── Testimonials ────────────────────────────────────────────────────────────

const TESTIMONIAL_COLUMNS = 'id,name,context,quote,verified';

export async function getTestimonials(): Promise<Testimonial[]> {
  return must(await publicDb.from('testimonials').select(TESTIMONIAL_COLUMNS).order('position').overrideTypes<Testimonial[], { merge: false }>(), 'load testimonials');
}

export async function saveTestimonial(t: Omit<Testimonial, 'id'> & { id?: string }): Promise<Testimonial> {
  const db = await staffDb();
  const fields = { name: t.name, context: t.context, quote: t.quote, verified: t.verified };
  const rows = must(
    t.id
      ? await db.from('testimonials').update(fields).eq('id', t.id).select(TESTIMONIAL_COLUMNS).overrideTypes<Testimonial[], { merge: false }>()
      : await db
          .from('testimonials')
          .insert({ id: refCode('T'), ...fields })
          .select(TESTIMONIAL_COLUMNS)
          .overrideTypes<Testimonial[], { merge: false }>(),
    'save the testimonial',
  );
  if (!rows.length) throw new Error('Could not save the testimonial: it no longer exists, or you don’t have permission.');
  emitDataChanged('testimonials');
  return rows[0];
}

export async function deleteTestimonial(id: string): Promise<void> {
  const db = await staffDb();
  const rows = must(await db.from('testimonials').delete().eq('id', id).select('id'), 'delete the testimonial');
  if (!rows.length) throw new Error('Could not delete the testimonial.');
  emitDataChanged('testimonials');
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const db = await staffDb();
  const [props, enq] = await Promise.all([
    db.from('properties').select('status,featured').overrideTypes<Pick<Property, 'status' | 'featured'>[], { merge: false }>(),
    db.from('enquiries').select('status,kind').overrideTypes<Pick<Enquiry, 'status' | 'kind'>[], { merge: false }>(),
  ]);
  return dashboardStats(must(props, 'load listing totals'), must(enq, 'load enquiry totals'));
}

/** Demo-only: there is no "reset" for the real database. */
export async function resetDemoData(): Promise<void> {
  throw new Error('Resetting is only available on the demo data.');
}

export async function adminLogin(email: string, password: string): Promise<LoginResult> {
  const db = await staffDb();
  const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    if (error.code === 'invalid_credentials') return { ok: false, message: 'Those details did not match. Please try again.' };
    if (error.code === 'email_not_confirmed') return { ok: false, message: 'This account’s email address hasn’t been confirmed yet.' };
    return { ok: false, message: 'We couldn’t sign you in just now. Check your connection and try again.' };
  }
  const { data: isStaff, error: staffError } = await db.rpc('is_staff');
  if (staffError || isStaff !== true) {
    await db.auth.signOut();
    return { ok: false, message: 'This account doesn’t have admin access. Ask MADZO to add you as staff.' };
  }
  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  const db = await staffDb();
  await db.auth.signOut();
}

/** The signed-in staff member, or null. Confirms with the server that the account is still staff. */
export async function getAdminSession(): Promise<{ email: string } | null> {
  const db = await staffDb();
  const { data } = await db.auth.getSession();
  if (!data.session) return null;
  const { data: isStaff, error } = await db.rpc('is_staff');
  if (error || isStaff !== true) return null;
  return { email: data.session.user.email ?? '' };
}

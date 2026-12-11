/**
 * Pure helpers shared by both data backends (src/services/local.ts and
 * src/services/supabase.ts). Nothing here reads or writes data.
 */
import type { Enquiry, Property, PropertyFilters } from '@/types';

/** Fired on window whenever stored data changes, so open views can refresh. */
export const DATA_CHANGED_EVENT = 'madzo:data-changed';

export function emitDataChanged(key: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT, { detail: { key } }));
}

export type PropertyInput = Omit<Property, 'id' | 'slug' | 'dateAdded'> & { slug?: string; dateAdded?: string };

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');

export const refCode = (prefix: string) => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) code += alphabet[b % alphabet.length];
  return `${prefix}-${code}`;
};

export const enquiryPrefix = (kind: Enquiry['kind']) => (kind === 'management' ? 'MGT' : kind === 'listing' ? 'LST' : 'ENQ');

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

/** Featured listings, newest first, with available ones leading the homepage. */
export function pickFeatured(list: Property[], limit: number): Property[] {
  const featured = applyFilters(
    list.filter((p) => p.featured),
    { sort: 'newest' },
  );
  featured.sort((a, b) => Number(b.status === 'available') - Number(a.status === 'available'));
  return featured.slice(0, limit);
}

export function rankSimilar(p: Property, list: Property[], limit: number): Property[] {
  return list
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

type Ref = Pick<Property, 'id' | 'slug'>;

export function uniqueSlug(base: string, list: Ref[], ignoreId?: string) {
  let slug = slugify(base) || 'property';
  let n = 2;
  while (list.some((p) => p.slug === slug && p.id !== ignoreId)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

/** Next reference for a location, e.g. MZ-BOF-004. */
export function nextReference(location: string, list: Ref[]) {
  const code = (location.replace(/[^a-z]/gi, '').slice(0, 3) || 'GEN').toUpperCase();
  const nums = list
    .filter((p) => p.id.startsWith(`MZ-${code}-`))
    .map((p) => parseInt(p.id.split('-')[2] ?? '0', 10))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `MZ-${code}-${String(next).padStart(3, '0')}`;
}

export function dashboardStats(props: Pick<Property, 'status' | 'featured'>[], enq: Pick<Enquiry, 'status' | 'kind'>[]) {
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

export type LoginResult = { ok: true } | { ok: false; message: string };

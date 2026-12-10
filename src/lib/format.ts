import type { Property, PropertyStatus } from '@/types';

const kes = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 });

/** KES 12,500,000 */
export const formatKES = (n: number) => `KES ${kes.format(n)}`;

/** Compact form for chips and filters: KES 12.5M, KES 180K */
export const formatKESCompact = (n: number) => {
  if (n >= 1_000_000) return `KES ${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `KES ${Math.round(n / 1_000)}K`;
  return `KES ${n}`;
};

/** "KES 180,000 / month" for rentals; the full price for sales. */
export const formatPrice = (p: Pick<Property, 'price' | 'purpose'>) =>
  p.purpose === 'rent' ? `${formatKES(p.price)} / month` : formatKES(p.price);

export const statusLabel: Record<PropertyStatus, string> = {
  available: 'Available',
  'under-offer': 'Under Offer',
  sold: 'Sold',
  let: 'Let',
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' });

export const titleCase = (s: string) => s.replace(/(^|[-\s])(\w)/g, (_m, sep: string, c: string) => (sep === '-' ? ' ' : sep) + c.toUpperCase());

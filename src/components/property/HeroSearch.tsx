import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import type { Purpose } from '@/types';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { priceBands } from '@/lib/priceBands';
import { cn } from '@/lib/cn';

export function HeroSearch({ className }: { className?: string }) {
  const navigate = useNavigate();
  const { locations, types } = useTaxonomy();
  const [purpose, setPurpose] = useState<Purpose>('buy');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [band, setBand] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ purpose });
    if (location) params.set('location', location);
    if (type) params.set('type', type);
    const b = band !== '' ? priceBands[purpose][Number(band)] : undefined;
    if (b?.min != null) params.set('minPrice', String(b.min));
    if (b?.max != null) params.set('maxPrice', String(b.max));
    navigate(`/properties?${params.toString()}`);
  };

  const label = 'mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-widest text-ink-muted';
  const select = 'field-input min-h-[46px] border-transparent bg-sand-100 py-2.5 text-[0.95rem] focus:bg-white';

  return (
    <form role="search" aria-label="Search properties" onSubmit={onSubmit} className={cn('rounded bg-ivory p-5 shadow-lift md:p-6', className)}>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr_auto] lg:items-end">
        <fieldset>
          <legend className={label}>Looking to</legend>
          <div className="inline-flex w-full rounded bg-sand-100 p-1 lg:w-auto">
            {(['buy', 'rent'] as const).map((p) => (
              <label
                key={p}
                className={cn(
                  'flex min-h-[38px] flex-1 cursor-pointer items-center justify-center rounded-sm px-5 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-bronze-500',
                  purpose === p ? 'bg-ocean-900 text-ivory' : 'text-ocean-900 hover:bg-sand-200',
                )}
              >
                <input
                  type="radio"
                  name="purpose"
                  value={p}
                  checked={purpose === p}
                  onChange={() => {
                    setPurpose(p);
                    setBand('');
                  }}
                  className="sr-only"
                />
                {p === 'buy' ? 'Buy' : 'Rent'}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="hs-location" className={label}>
            Location
          </label>
          <select id="hs-location" value={location} onChange={(e) => setLocation(e.target.value)} className={select}>
            <option value="">All coastal locations</option>
            {locations.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="hs-type" className={label}>
            Property type
          </label>
          <select id="hs-type" value={type} onChange={(e) => setType(e.target.value)} className={select}>
            <option value="">Any type</option>
            {types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="hs-price" className={label}>
            Price range
          </label>
          <select id="hs-price" value={band} onChange={(e) => setBand(e.target.value)} className={select}>
            <option value="">Any price</option>
            {priceBands[purpose].map((b, i) => (
              <option key={b.label} value={i}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary w-full md:col-span-2 lg:col-span-1 lg:w-auto">
          <Search size={18} strokeWidth={1.5} aria-hidden="true" /> Search
        </button>
      </div>
    </form>
  );
}

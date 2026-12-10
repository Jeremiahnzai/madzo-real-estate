import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutGrid, Map as MapIcon, SearchX, SlidersHorizontal, X } from 'lucide-react';
import type { PropertyFilters, PropertyStatus, Purpose, SortKey } from '@/types';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { PropertiesMap } from '@/components/map/LazyMaps';
import { useAsync } from '@/hooks/useAsync';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { getProperties } from '@/services/api';
import { priceSteps } from '@/lib/priceBands';
import { formatKESCompact, statusLabel } from '@/lib/format';
import { media } from '@/config/media';
import { cn } from '@/lib/cn';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Recently added' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];
const STATUSES = Object.keys(statusLabel) as PropertyStatus[];
const FILTER_KEYS = ['q', 'location', 'type', 'purpose', 'status', 'minPrice', 'maxPrice'] as const;

const num = (v: string | null) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const { locations, types, locationBySlug, typeLabel } = useTaxonomy();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const purpose = (params.get('purpose') as Purpose | null) ?? undefined;
  const view = params.get('view') === 'map' ? 'map' : 'grid';
  const sort = (params.get('sort') as SortKey | null) ?? 'newest';
  const locationParam = params.get('location') ?? '';
  const locationInfo = locationParam ? locationBySlug(locationParam) : undefined;

  const filters: PropertyFilters = useMemo(
    () => ({
      q: params.get('q') ?? undefined,
      location: locationInfo?.name ?? (locationParam || undefined),
      type: params.get('type') ?? undefined,
      purpose: purpose === 'buy' || purpose === 'rent' ? purpose : undefined,
      status: (params.get('status') as PropertyStatus | null) ?? undefined,
      minPrice: num(params.get('minPrice')),
      maxPrice: num(params.get('maxPrice')),
      sort,
    }),
    [params, locationInfo, locationParam, purpose, sort],
  );

  const filtersKey = JSON.stringify(filters);
  const { data, loading } = useAsync(() => getProperties(filters), [filtersKey], `properties:${filtersKey}`);

  /** Update one or more params. Selects push history (Back restores them); typing replaces. */
  const update = (patch: Record<string, string | undefined>, opts: { replace?: boolean } = {}) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: opts.replace, preventScrollReset: true });
  };

  // Keyword: local state, debounced into the URL; resyncs when Back/Forward changes the URL.
  const qParam = params.get('q') ?? '';
  const [q, setQ] = useState(qParam);
  useEffect(() => setQ(qParam), [qParam]);
  useEffect(() => {
    if (q === qParam) return;
    const t = window.setTimeout(() => update({ q: q.trim() || undefined }, { replace: true }), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const activeCount = FILTER_KEYS.filter((k) => params.get(k)).length;
  const clearAll = () => {
    const next = new URLSearchParams();
    if (params.get('view')) next.set('view', params.get('view')!);
    if (params.get('sort')) next.set('sort', params.get('sort')!);
    setQ('');
    setParams(next, { preventScrollReset: true });
  };

  const steps = purpose ? priceSteps[purpose] : null;
  const heading = purpose === 'buy' ? 'Properties for Sale' : purpose === 'rent' ? 'Properties to Rent' : 'Coastal Properties';
  const intro =
    purpose === 'rent'
      ? 'Furnished cottages, family villas and apartments to let along the Kilifi coast.'
      : purpose === 'buy'
        ? 'Beachfront land, ocean-view plots, villas and family homes for sale.'
        : 'Land, villas and homes to buy or rent, from Mtwapa to Malindi.';

  // Human-readable chips for active filters.
  const chips: { key: string; label: string; patch: Record<string, undefined> }[] = [];
  if (filters.q) chips.push({ key: 'q', label: `“${filters.q}”`, patch: { q: undefined } });
  if (filters.purpose) chips.push({ key: 'purpose', label: filters.purpose === 'buy' ? 'For sale' : 'To rent', patch: { purpose: undefined, minPrice: undefined, maxPrice: undefined } as Record<string, undefined> });
  if (locationParam) chips.push({ key: 'location', label: locationInfo?.name ?? locationParam, patch: { location: undefined } });
  if (filters.type) chips.push({ key: 'type', label: typeLabel(filters.type), patch: { type: undefined } });
  if (filters.status) chips.push({ key: 'status', label: statusLabel[filters.status] ?? filters.status, patch: { status: undefined } });
  if (filters.minPrice != null) chips.push({ key: 'min', label: `From ${formatKESCompact(filters.minPrice)}`, patch: { minPrice: undefined } });
  if (filters.maxPrice != null) chips.push({ key: 'max', label: `Up to ${formatKESCompact(filters.maxPrice)}`, patch: { maxPrice: undefined } });

  const fieldLabel = 'mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-widest text-ink-muted';
  const input = 'field-input min-h-[44px] py-2 text-[0.95rem]';

  return (
    <>
      <Seo
        title={`${heading}${locationInfo ? ` in ${locationInfo.name}` : ''} — Kenyan Coast`}
        description={`${intro} Browse demonstration listings from MADZO Real Estate, Bofa, Kilifi.`}
        image={media.properties.src}
      />
      <PageHero
        eyebrow={locationInfo ? `${locationInfo.name}, Kenyan Coast` : 'Listings'}
        title={locationInfo ? `${heading} in ${locationInfo.name}` : heading}
        intro={intro}
        image={locationInfo?.image ?? media.properties.src}
        imageAlt={locationInfo ? `The coast at ${locationInfo.name}` : media.properties.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Properties' }]}
      />

      <section className="bg-ivory pb-24 pt-10 md:pt-14" aria-label="Search results">
        <div className="container-x">
          {/* Purpose tabs */}
          <nav aria-label="Buy or rent" className="flex gap-1 border-b border-sand-200">
            {[
              { v: undefined, label: 'All' },
              { v: 'buy', label: 'Buy' },
              { v: 'rent', label: 'Rent' },
            ].map((t) => {
              const active = (purpose ?? undefined) === t.v;
              return (
                <button
                  key={t.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ purpose: t.v, minPrice: undefined, maxPrice: undefined })}
                  className={cn(
                    '-mb-px border-b-2 px-5 py-3 text-sm font-semibold uppercase tracking-wide2 transition-colors',
                    active ? 'border-ocean-900 text-ocean-900' : 'border-transparent text-ink-muted hover:text-ocean-900',
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>

          {/* Filters */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="filters-panel"
              className="btn btn-outline btn-sm w-full lg:hidden"
            >
              <SlidersHorizontal size={16} strokeWidth={1.5} aria-hidden="true" /> {filtersOpen ? 'Hide filters' : 'Show filters'}
              {activeCount > 0 && <span className="ml-1 rounded-full bg-ocean-900 px-2 py-0.5 text-[0.65rem] text-ivory">{activeCount}</span>}
            </button>
            <form
              id="filters-panel"
              role="search"
              aria-label="Filter properties"
              onSubmit={(e) => e.preventDefault()}
              className={cn('mt-4 grid gap-4 rounded bg-sand-100 p-5 sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-6 lg:p-6', !filtersOpen && 'hidden')}
            >
              <div className="sm:col-span-2 lg:col-span-2">
                <label htmlFor="f-q" className={fieldLabel}>
                  Keyword
                </label>
                <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. pool, beachfront, MZ-BOF-001" className={input} />
              </div>
              <div>
                <label htmlFor="f-location" className={fieldLabel}>
                  Location
                </label>
                <select id="f-location" value={locationInfo?.slug ?? locationParam} onChange={(e) => update({ location: e.target.value || undefined })} className={input}>
                  <option value="">All locations</option>
                  {locations.map((l) => (
                    <option key={l.slug} value={l.slug}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-type" className={fieldLabel}>
                  Type
                </label>
                <select id="f-type" value={filters.type ?? ''} onChange={(e) => update({ type: e.target.value || undefined })} className={input}>
                  <option value="">Any type</option>
                  {types.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-purpose" className={fieldLabel}>
                  Purpose
                </label>
                <select
                  id="f-purpose"
                  value={filters.purpose ?? ''}
                  onChange={(e) => update({ purpose: e.target.value || undefined, minPrice: undefined, maxPrice: undefined })}
                  className={input}
                >
                  <option value="">Buy or rent</option>
                  <option value="buy">Buy</option>
                  <option value="rent">Rent</option>
                </select>
              </div>
              <div>
                <label htmlFor="f-status" className={fieldLabel}>
                  Status
                </label>
                <select id="f-status" value={filters.status ?? ''} onChange={(e) => update({ status: e.target.value || undefined })} className={input}>
                  <option value="">Any status</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
                  <div>
                    <label htmlFor="f-min" className={fieldLabel}>
                      Min price{purpose === 'rent' ? ' / month' : ''}
                    </label>
                    <select
                      id="f-min"
                      disabled={!steps}
                      aria-describedby={!steps ? 'price-hint' : undefined}
                      value={filters.minPrice ?? ''}
                      onChange={(e) => update({ minPrice: e.target.value || undefined })}
                      className={input}
                    >
                      <option value="">No minimum</option>
                      {steps?.map((s) => (
                        <option key={s} value={s} disabled={filters.maxPrice != null && s > filters.maxPrice}>
                          {formatKESCompact(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-max" className={fieldLabel}>
                      Max price{purpose === 'rent' ? ' / month' : ''}
                    </label>
                    <select
                      id="f-max"
                      disabled={!steps}
                      aria-describedby={!steps ? 'price-hint' : undefined}
                      value={filters.maxPrice ?? ''}
                      onChange={(e) => update({ maxPrice: e.target.value || undefined })}
                      className={input}
                    >
                      <option value="">No maximum</option>
                      {steps?.map((s) => (
                        <option key={s} value={s} disabled={filters.minPrice != null && s < filters.minPrice}>
                          {formatKESCompact(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {!steps && (
                  <p id="price-hint" className="mt-2 text-xs text-ink-muted">
                    Choose Buy or Rent to filter by price.
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Results toolbar */}
          <div className="mt-8 flex flex-col gap-4 border-b border-sand-200 pb-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <p aria-live="polite" className="mr-2 font-display text-xl text-ocean-900">
                {loading && !data ? 'Searching…' : `${data?.length ?? 0} ${data?.length === 1 ? 'property' : 'properties'}`}
              </p>
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => (c.key === 'q' && setQ(''), update(c.patch))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-white px-3 py-1.5 text-xs font-semibold text-ocean-900 hover:border-ocean-700"
                  aria-label={`Remove filter: ${c.label}`}
                >
                  {c.label} <X size={12} strokeWidth={2} aria-hidden="true" />
                </button>
              ))}
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="ml-1 text-xs font-semibold uppercase tracking-wide2 text-bronze-700 underline-offset-4 hover:underline">
                  Clear filters
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="f-sort" className="sr-only">
                Sort by
              </label>
              <select id="f-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? undefined : e.target.value })} className="field-input min-h-[44px] w-auto py-2 text-sm">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    Sort: {s.label}
                  </option>
                ))}
              </select>
              <div className="inline-flex rounded border border-sand-300 bg-white p-1" role="group" aria-label="View">
                {(
                  [
                    ['grid', LayoutGrid, 'Grid view'],
                    ['map', MapIcon, 'Map view'],
                  ] as const
                ).map(([v, Icon, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    aria-label={label}
                    title={label}
                    onClick={() => update({ view: v === 'grid' ? undefined : v })}
                    className={cn('inline-flex h-9 w-10 items-center justify-center rounded-sm', view === v ? 'bg-ocean-900 text-ivory' : 'text-ocean-900 hover:bg-sand-100')}
                  >
                    <Icon size={17} strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mt-10">
            {loading && !data ? (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <PropertyCardSkeleton key={i} />
                ))}
              </div>
            ) : data && data.length === 0 ? (
              <div className="mx-auto max-w-lg py-16 text-center">
                <SearchX size={36} strokeWidth={1} className="mx-auto text-bronze-700" aria-hidden="true" />
                <h2 className="mt-6 text-3xl">Nothing matches just yet.</h2>
                <p className="mt-4 text-ink-muted">
                  Try widening your search, or tell us what you are looking for. Many coastal properties change hands before they are ever advertised.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <button type="button" onClick={clearAll} className="btn btn-primary">
                    Clear filters
                  </button>
                  <Link to="/contact?service=Land%20Acquisition" className="btn btn-outline">
                    Tell us your brief
                  </Link>
                </div>
              </div>
            ) : view === 'map' ? (
              <div>
                <div className="h-[70vh] min-h-[420px] overflow-hidden rounded shadow-card">
                  <PropertiesMap properties={data ?? []} />
                </div>
                <p className="mt-3 text-sm text-ink-muted">
                  Pins show <strong className="font-semibold">approximate demo locations</strong>, not the actual property sites.
                </p>
              </div>
            ) : (
              <div className={cn('grid gap-8 sm:grid-cols-2 lg:grid-cols-3', loading && 'opacity-60 transition-opacity')}>
                {data?.map((p, i) => <PropertyCard key={p.id} property={p} headingLevel="h2" priority={i < 3} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight, Bath, BedDouble, MapPin, Maximize2 } from 'lucide-react';
import type { Property } from '@/types';
import { SmartImage } from '@/components/ui/SmartImage';
import { DemoTag, StatusBadge } from '@/components/ui/StatusBadge';
import { formatPrice } from '@/lib/format';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { cn } from '@/lib/cn';

type Props = { property: Property; headingLevel?: 'h2' | 'h3'; priority?: boolean };

export function PropertyCard({ property: p, headingLevel: H = 'h3', priority }: Props) {
  const { typeLabel } = useTaxonomy();
  const muted = p.status === 'sold' || p.status === 'let';
  return (
    <article className={cn('group relative flex h-full flex-col overflow-hidden rounded shadow-card transition-shadow duration-300 hover:shadow-lift', muted ? 'bg-sand-100' : 'bg-white')}>
      <div className="relative">
        <SmartImage
          src={p.images[0] ?? ''}
          alt={`${p.title} in ${p.location}`}
          width={800}
          height={600}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          priority={priority}
          wrapperClassName={cn('aspect-[4/3]', muted && 'opacity-75 grayscale-[45%]')}
          className="duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <StatusBadge status={p.status} />
          {p.isDemo && <DemoTag />}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide2 text-ink-muted">
          <span>{typeLabel(p.type)}</span>
          <span>{p.purpose === 'rent' ? 'To rent' : 'For sale'}</span>
        </div>
        <H className="mt-3 text-[1.6rem] leading-tight">
          <Link to={`/properties/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {p.title}
          </Link>
        </H>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
          <MapPin size={16} strokeWidth={1.5} className="shrink-0 text-bronze-700" aria-hidden="true" />
          {p.location}, Kilifi Coast
        </p>
        <p className="mt-4 line-clamp-2 text-sm text-ink-muted">{p.summary}</p>

        <div className="mt-auto pt-6">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-sand-200 pt-4 text-sm text-ink-muted">
            {p.bedrooms != null && (
              <li className="flex items-center gap-1.5">
                <BedDouble size={17} strokeWidth={1.5} aria-hidden="true" />
                {p.bedrooms} <span className="sr-only">bedrooms</span>
                <span aria-hidden="true">bed</span>
              </li>
            )}
            {p.bathrooms != null && (
              <li className="flex items-center gap-1.5">
                <Bath size={17} strokeWidth={1.5} aria-hidden="true" />
                {p.bathrooms} <span className="sr-only">bathrooms</span>
                <span aria-hidden="true">bath</span>
              </li>
            )}
            {p.landSize && (
              <li className="flex items-center gap-1.5">
                <Maximize2 size={15} strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">Land size:</span> {p.landSize}
              </li>
            )}
          </ul>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <p className="whitespace-nowrap font-display text-[1.55rem] font-semibold leading-none text-ocean-900">
              {formatPrice(p)}
            </p>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold uppercase tracking-wide2 text-ocean-700 transition-colors group-hover:text-bronze-700" aria-hidden="true">
              View property <ArrowRight size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded bg-white shadow-card" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-sand-200" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-1/3 animate-pulse rounded bg-sand-200" />
        <div className="h-6 w-3/4 animate-pulse rounded bg-sand-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-sand-200" />
        <div className="h-10 w-full animate-pulse rounded bg-sand-100" />
      </div>
    </div>
  );
}

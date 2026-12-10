import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Bath, BedDouble, Check, Home as HomeIcon, MapPin, Maximize2, Phone, Ruler, Sparkles, TriangleAlert } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DemoTag, StatusBadge } from '@/components/ui/StatusBadge';
import { Gallery } from '@/components/property/Gallery';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyEnquiryForm } from '@/components/forms/PropertyEnquiryForm';
import { PinMap } from '@/components/map/LazyMaps';
import { WhatsAppGlyph } from '@/components/layout/WhatsAppFloat';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAsync } from '@/hooks/useAsync';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { getProperty, getSimilarProperties } from '@/services/api';
import { formatPrice, formatDate } from '@/lib/format';
import { absoluteUrl, googleMapsLink, propertyWhatsappMessage, telLink, whatsappLink } from '@/lib/links';
import { sizedUrl } from '@/lib/images';
import { site } from '@/config/site';
import NotFound from './NotFound';

export default function PropertyDetail() {
  const { slug = '' } = useParams();
  const { data: p, loading } = useAsync(() => getProperty(slug), [slug], `property:${slug}`);
  const similar = useAsync(() => (p ? getSimilarProperties(p, 3) : Promise.resolve([])), [p?.id], `similar:${p?.id ?? ''}`);
  const { typeLabel, locationBySlug } = useTaxonomy();

  // Reserve space for the mobile sticky enquiry bar so it never covers the footer.
  useEffect(() => {
    document.body.classList.add('has-mobile-bar');
    return () => document.body.classList.remove('has-mobile-bar');
  }, []);

  if (loading && p === undefined) return <PageLoader label="Loading property" />;
  if (!p) return <NotFound message="We couldn’t find that property. It may have been sold, let or removed." />;

  const url = absoluteUrl(`/properties/${p.slug}`);
  const wa = whatsappLink(propertyWhatsappMessage(p.title, p.id, url));
  const loc = locationBySlug(p.location);
  const paragraphs = p.description.split(/\n\s*\n/).filter(Boolean);

  const facts = [
    { Icon: HomeIcon, label: 'Type', value: typeLabel(p.type) },
    p.landSize && { Icon: Maximize2, label: 'Land size', value: p.landSize },
    p.bedrooms != null && { Icon: BedDouble, label: 'Bedrooms', value: String(p.bedrooms) },
    p.bathrooms != null && { Icon: Bath, label: 'Bathrooms', value: String(p.bathrooms) },
    p.builtUpArea && { Icon: Ruler, label: 'Built-up area', value: p.builtUpArea },
  ].filter(Boolean) as { Icon: typeof HomeIcon; label: string; value: string }[];

  const availability =
    p.status === 'sold' || p.status === 'let' ? 'https://schema.org/SoldOut' : p.status === 'under-offer' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    description: p.summary,
    url,
    datePosted: p.dateAdded,
    image: p.images.slice(0, 3).map((i) => sizedUrl(i, 1200)),
    contentLocation: {
      '@type': 'Place',
      name: `${p.area}, ${p.location}`,
      address: { '@type': 'PostalAddress', addressLocality: p.location, addressRegion: 'Kilifi County', addressCountry: 'KE' },
    },
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'KES',
      availability,
      businessFunction: p.purpose === 'rent' ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell',
      seller: { '@type': 'RealEstateAgent', name: site.name, url: site.url },
    },
  };

  return (
    <>
      <Seo
        title={`${p.title}, ${p.location} — ${formatPrice(p)}`}
        description={`${p.summary} Ref ${p.id}. Demonstration listing from MADZO Real Estate.`}
        image={sizedUrl(p.images[0] ?? site.ogImage, 1200, 630)}
        type="article"
        jsonLd={jsonLd}
      />

      <div className="bg-ivory pb-28 pt-[calc(var(--header-h,112px)+2rem)] lg:pb-24">
        <div className="container-x">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Properties', to: '/properties' },
              { label: p.location, to: `/properties?location=${loc?.slug ?? p.location.toLowerCase()}` },
              { label: p.title },
            ]}
          />

          <header className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={p.status} />
                {p.isDemo && <DemoTag />}
                <span className="text-xs font-semibold uppercase tracking-wide2 text-ink-muted">Ref: {p.id}</span>
              </div>
              <h1 className="mt-4 text-[2.4rem] leading-[1.05] md:text-4xl">{p.title}</h1>
              <p className="mt-3 flex items-center gap-2 text-ink-muted">
                <MapPin size={18} strokeWidth={1.5} className="shrink-0 text-bronze-700" aria-hidden="true" />
                {p.area.toLowerCase().includes(p.location.toLowerCase()) ? `${p.area}, Kilifi Coast` : `${p.area} · ${p.location}, Kilifi Coast`}
              </p>
            </div>
            <div className="lg:text-right">
              <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">{p.purpose === 'rent' ? 'Monthly rent' : 'Asking price'}</p>
              <p className="mt-1 font-display text-[2.4rem] font-semibold leading-none text-ocean-900 md:text-3xl">{formatPrice(p)}</p>
              {p.priceLabel && p.purpose === 'buy' && <p className="mt-1 text-sm text-ink-muted">{p.priceLabel}</p>}
            </div>
          </header>

          <div className="mt-8">
            <Gallery images={p.images} title={p.title} />
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded border border-sand-200 bg-sand-200 sm:grid-cols-3 lg:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1">
            {facts.map(({ Icon, label, value }) => (
              <div key={label} className="bg-white px-5 py-4">
                <dt className="flex items-start gap-2 text-[0.68rem] font-semibold uppercase tracking-widest text-ink-muted">
                  <Icon size={15} strokeWidth={1.5} className="shrink-0" aria-hidden="true" /> {label}
                </dt>
                <dd className="mt-1 font-semibold text-ocean-900">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_400px] lg:gap-16">
            <div className="min-w-0 space-y-16">
              <section aria-labelledby="desc">
                <h2 id="desc" className="text-3xl">
                  About this property
                </h2>
                <div className="mt-6 space-y-5 text-lg text-ink-muted">
                  {paragraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                <p className="mt-6 text-sm text-ink-muted">Listed {formatDate(p.dateAdded)}.</p>
              </section>

              {p.features.length > 0 && (
                <section aria-labelledby="features">
                  <h2 id="features" className="text-3xl">
                    Features
                  </h2>
                  <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <Check size={18} strokeWidth={1.75} className="mt-1 shrink-0 text-status-available" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {p.amenities.length > 0 && (
                <section aria-labelledby="amenities">
                  <h2 id="amenities" className="text-3xl">
                    Nearby
                  </h2>
                  <ul className="mt-6 divide-y divide-sand-200 border-y border-sand-200">
                    {p.amenities.map((a) => (
                      <li key={a.name} className="flex items-center justify-between gap-6 py-3.5">
                        <span>{a.name}</span>
                        <span className="shrink-0 text-sm font-semibold text-ocean-700">{a.distance}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-ink-muted">Distances are approximate.</p>
                </section>
              )}

              {p.investmentHighlights.length > 0 && (
                <section aria-labelledby="highlights" className="rounded bg-ocean-900 p-8 text-ivory md:p-10">
                  <h2 id="highlights" className="text-3xl text-ivory">
                    {p.purpose === 'rent' ? 'Good to know' : 'Investment highlights'}
                  </h2>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                    {p.investmentHighlights.map((h) => (
                      <li key={h} className="flex gap-3 text-ivory/90">
                        <Sparkles size={18} strokeWidth={1.25} className="mt-1 shrink-0 text-bronze-500" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section aria-labelledby="location">
                <h2 id="location" className="text-3xl">
                  Location
                </h2>
                <p className="mt-3 flex items-start gap-2 rounded-sm bg-sand-100 px-4 py-3 text-sm text-ocean-900">
                  <TriangleAlert size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-status-offer" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold">Approximate demo location — not the actual property site.</strong> Exact locations are shared on enquiry.
                  </span>
                </p>
                <div className="mt-4 h-[360px] overflow-hidden rounded shadow-card md:h-[420px]">
                  <PinMap lat={p.coords.lat} lng={p.coords.lng} label={`${p.title} — approximate demo location`} />
                </div>
                <a href={googleMapsLink(p.coords.lat, p.coords.lng)} target="_blank" rel="noopener noreferrer" className="link-underline mt-5 text-sm">
                  Open in Google Maps <ArrowRight size={14} strokeWidth={1.5} />
                </a>
              </section>

              <section aria-labelledby="diligence" className="border-l-2 border-bronze-500 pl-6 text-sm text-ink-muted">
                <h2 id="diligence" className="font-sans text-sm font-semibold uppercase tracking-widest text-ocean-900">
                  Due diligence
                </h2>
                <p className="mt-2">
                  Title documentation is to be verified during due diligence. We recommend an official land search and the guidance of an independent advocate before any
                  payment or commitment. This is a demonstration listing; details are illustrative.
                </p>
              </section>
            </div>

            {/* Sticky enquiry sidebar */}
            <aside id="enquire" aria-labelledby="enquire-title" className="scroll-mt-32">
              <div className="rounded bg-white p-6 shadow-card md:p-8 lg:sticky lg:top-[calc(var(--header-h,112px)+1.5rem)]">
                <h2 id="enquire-title" className="text-2xl">
                  Enquire about this property
                </h2>
                <p className="mt-1 text-sm text-ink-muted">We usually reply within one working day.</p>
                <div className="mt-6">
                  <PropertyEnquiryForm property={p} />
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-sand-200 pt-6">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
                    <WhatsAppGlyph size={18} /> WhatsApp
                  </a>
                  <a href={telLink()} className="btn btn-outline btn-sm">
                    <Phone size={16} strokeWidth={1.5} aria-hidden="true" /> Call
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {similar.data && similar.data.length > 0 && (
            <section aria-labelledby="similar" className="mt-24 border-t border-sand-200 pt-16">
              <div className="flex items-end justify-between gap-6">
                <h2 id="similar" className="text-3xl">
                  Similar properties
                </h2>
                <Link to={`/properties?location=${loc?.slug ?? p.location.toLowerCase()}`} className="link-underline hidden text-sm sm:inline-flex">
                  More in {p.location} <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
              </div>
              <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {similar.data.map((s) => (
                  <PropertyCard key={s.id} property={s} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Mobile sticky enquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-ivory/95 pb-[env(safe-area-inset-bottom)] shadow-nav backdrop-blur lg:hidden">
        <div className="container-x flex items-center gap-2 py-3">
          <div className="mr-auto min-w-0">
            <p className="truncate text-xs text-ink-muted">Ref {p.id}</p>
            <p className="truncate font-display text-lg font-semibold leading-tight text-ocean-900">{formatPrice(p)}</p>
          </div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm !px-3" aria-label="Enquire on WhatsApp">
            <WhatsAppGlyph size={18} />
          </a>
          <a href={telLink()} className="btn btn-outline btn-sm !px-3" aria-label="Call MADZO">
            <Phone size={16} strokeWidth={1.5} />
          </a>
          <a href="#enquire" className="btn btn-primary btn-sm">
            Enquire
          </a>
        </div>
      </div>
    </>
  );
}

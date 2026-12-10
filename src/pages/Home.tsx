import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, Handshake, KeyRound, Gem, UserRound } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { SmartImage } from '@/components/ui/SmartImage';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ServiceIcon } from '@/components/ui/Icon';
import { HeroSearch } from '@/components/property/HeroSearch';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { TestimonialCard } from '@/components/sections/TestimonialCard';
import { ContactDetails } from '@/components/sections/ContactDetails';
import { useAsync } from '@/hooks/useAsync';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { getFeaturedProperties, getServices, getTestimonials } from '@/services/api';
import { site } from '@/config/site';
import { media } from '@/config/media';
import { absoluteUrl } from '@/lib/links';
import { cn } from '@/lib/cn';


const trust = ['Coastal specialists', 'Based in Bofa, Kilifi', 'Sales, lettings & management', 'Clear, honest guidance'];

const reasons = [
  { Icon: Compass, title: 'Coastal market knowledge', text: 'We live and work on this coast. We know the roads, the beaches, the neighbourhoods and what each is right for.' },
  { Icon: Gem, title: 'Premium opportunities', text: 'Carefully chosen land and homes, from eighth-acre plots to beachfront acreage and Swahili-style villas.' },
  { Icon: Handshake, title: 'Professional service', text: 'Prompt replies, punctual viewings and written follow-up. We treat every enquiry with the same care.' },
  { Icon: Eye, title: 'Transparent transactions', text: 'Clear pricing, honest descriptions and early introductions to advocates and registered valuers.' },
  { Icon: UserRound, title: 'Personalised solutions', text: 'Whether you are buying a first plot or building a portfolio, we shape our advice to your plans.' },
  { Icon: KeyRound, title: 'Reliable property management', text: 'Tenants, maintenance and reporting handled locally, so owners at home or abroad can rest easy.' },
];

const ContactForm = lazy(() => import('@/components/forms/ContactForm').then((m) => ({ default: m.ContactForm })));

export default function Home() {
  const featured = useAsync(() => getFeaturedProperties(6), [], 'featured:6');
  const services = useAsync(getServices, [], 'services');
  const testimonials = useAsync(getTestimonials, [], 'testimonials');
  const { locations } = useTaxonomy();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: site.name,
    description: site.description,
    url: site.url,
    logo: absoluteUrl('/logo-dark.svg'),
    image: site.ogImage,
    telephone: site.contact.phoneHref,
    email: site.contact.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Bofa, Kilifi', addressRegion: 'Kilifi County', addressCountry: 'KE' },
    geo: { '@type': 'GeoCoordinates', latitude: site.office.lat, longitude: site.office.lng },
    areaServed: locations.map((l) => ({ '@type': 'Place', name: `${l.name}, Kenya` })),
  };

  return (
    <>
      <Seo
        title="MADZO Real Estate — Premium Coastal Property in Kilifi, Kenya"
        description="Beachfront land, ocean-view plots, villas and property management along the Kenyan Coast — Bofa, Kilifi, Watamu, Malindi, Vipingo and Mtwapa."
        jsonLd={jsonLd}
      />

      {/* A. Hero */}
      <section className="on-dark relative isolate bg-ocean-900">
        <div className="relative flex min-h-[100svh] items-center overflow-hidden">
          <SmartImage
            src={media.homeHero.src}
            alt={media.homeHero.alt}
            width={1920}
            height={1080}
            priority
            wrapperClassName="!absolute inset-0 -z-10"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ocean-900/85 via-ocean-900/55 to-ocean-900/20" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ocean-900/70 to-transparent" aria-hidden="true" />
          <div className="container-x pb-40 pt-44 md:pb-48">
            <p className="eyebrow eyebrow-light animate-fade-up">Karibu · Bofa, Kilifi</p>
            <h1 className="mt-6 max-w-4xl text-[2.9rem] leading-[1.02] text-ivory text-shadow sm:text-4xl lg:text-5xl">
              Discover Exceptional Coastal Properties.
            </h1>
            <p className="mt-7 max-w-xl animate-fade-up text-lg text-ivory/90 [animation-delay:120ms]">
              Your trusted partner in premium land, property investment and real estate management along the Kenyan Coast.
            </p>
            <div className="mt-10 flex animate-fade-up flex-col gap-3 [animation-delay:200ms] sm:flex-row">
              <Link to="/properties" className="btn btn-light">
                Explore Properties
              </Link>
              <Link to="/sell" className="btn btn-outline-light">
                List Your Property
              </Link>
            </div>
          </div>
        </div>
        <div className="container-x relative z-10 -mt-28 md:-mt-24">
          <HeroSearch className="animate-fade-up [animation-delay:300ms]" />
        </div>
      </section>

      {/* B. Trust strip */}
      <section aria-label="About MADZO in brief" className="bg-ocean-900 pb-10 pt-12 text-ivory md:pt-14">
        <ul className="container-x flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-center text-xs font-semibold uppercase tracking-widest text-ivory/80">
          {trust.map((t, i) => (
            <li key={t} className="flex items-center gap-10">
              {i > 0 && <span className="hidden h-1 w-1 rounded-full bg-bronze-500 md:block" aria-hidden="true" />}
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* C. Featured properties */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Featured properties"
              title="A considered selection from along the coast."
              intro="Beachfront land, ocean-view plots and coastal homes, each visited and described by our team."
            />
            <Reveal>
              <Link to="/properties" className="link-underline shrink-0 whitespace-nowrap">
                View all properties <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featured.loading && !featured.data
              ? Array.from({ length: 6 }, (_, i) => <PropertyCardSkeleton key={i} />)
              : featured.data?.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 80}>
                    <PropertyCard property={p} />
                  </Reveal>
                ))}
          </div>
        </div>
      </section>

      {/* D. About teaser */}
      <section className="section bg-sand-100">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal className="relative">
            <SmartImage
              src={media.homeAbout.src}
              alt={media.homeAbout.alt}
              width={1000}
              height={1250}
              sizes="(min-width: 1024px) 50vw, 100vw"
              wrapperClassName="aspect-[4/5] rounded"
            />
            <div className="absolute -bottom-6 -right-2 hidden w-56 rounded bg-ocean-900 p-6 text-ivory shadow-lift md:block lg:-right-10">
              <p className="font-display text-2xl leading-tight">Rooted in Bofa.</p>
              <p className="mt-2 text-sm text-ivory/75">Working across Kilifi County and the wider coast.</p>
            </div>
          </Reveal>
          <div>
            <SectionHeading
              eyebrow="About MADZO"
              title="More Than Property. We Build Lasting Value."
              intro={
                <>
                  <p>
                    MADZO Real Estate was founded on the coast, for the coast. We help families, investors and landowners buy, sell, let and look after land and
                    property, with clear advice and patient, personal service.
                  </p>
                  <p className="mt-4">
                    We believe a good property decision should feel calm and well informed. That means honest descriptions, early introductions to advocates, and
                    staying in touch long after the keys change hands.
                  </p>
                </>
              }
            />
            <Reveal className="mt-10">
              <Link to="/about" className="link-underline">
                Our story <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* E. Services overview */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow="What we do" title="Services shaped around coastal property." />
            <Reveal>
              <Link to="/services" className="link-underline shrink-0 whitespace-nowrap">
                All services <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </Reveal>
          </div>
          <ul className="mt-14 grid gap-px overflow-hidden rounded border border-sand-200 bg-sand-200 sm:grid-cols-2 lg:grid-cols-3">
            {services.data?.slice(0, 6).map((s, i) => (
              <Reveal as="li" key={s.slug} delay={(i % 3) * 60} className="bg-ivory">
                <Link to={`/services#${s.slug}`} className="group flex h-full flex-col p-8 transition-colors hover:bg-white md:p-10">
                  <ServiceIcon name={s.icon} className="text-bronze-700" />
                  <h3 className="mt-6 text-[1.6rem]">{s.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{s.short}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide2 text-ocean-700 group-hover:text-bronze-700">
                    Learn more <ArrowRight size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* F. Coastal investment */}
      <section className="section on-dark bg-ocean-900 text-ivory">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
            <SectionHeading tone="light" eyebrow="Where we work" title="Invest Where the Ocean Meets Opportunity." />
            <Reveal>
              <p className="max-w-xl text-lg text-ivory/80 lg:justify-self-end">
                From the quiet beaches of Bofa to the historic town of Malindi, each part of this coastline has its own character. Here is how we think about
                them.
              </p>
            </Reveal>
          </div>
          <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map((l, i) => (
              <Reveal as="li" key={l.slug} delay={(i % 3) * 80} className={cn(i % 3 === 1 && 'lg:mt-16')}>
                <Link to={`/properties?location=${l.slug}`} className="group block">
                  <SmartImage
                    src={l.image}
                    alt={`The coast at ${l.name}`}
                    width={800}
                    height={1000}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    wrapperClassName="aspect-[4/5] rounded"
                    className="duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-white/15 pb-4">
                    <h3 className="text-[2rem] text-ivory">{l.name}</h3>
                    <span className="text-xs font-semibold uppercase tracking-widest text-bronze-300">0{i + 1}</span>
                  </div>
                  <p className="mt-4 text-ivory/80">{l.description}</p>
                  <p className="mt-3 text-sm text-ivory/65">
                    <span className="font-semibold text-ivory/90">Suits:</span> {l.suits}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide2 text-ivory group-hover:text-bronze-300">
                    Properties in {l.name} <ArrowRight size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* G. Why choose MADZO */}
      <section className="section bg-sand-100">
        <div className="container-x grid gap-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              eyebrow="Why MADZO"
              title="Calm, local and careful."
              intro="Six principles guide every introduction, viewing and handover."
            />
          </div>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
            {reasons.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={(i % 2) * 80}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-xl text-bronze-700">0{i + 1}</span>
                  <span className="h-px flex-1 bg-sand-300" aria-hidden="true" />
                  <Icon size={22} strokeWidth={1.25} className="text-ocean-700" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-[1.6rem]">{title}</h3>
                <p className="mt-2 text-ink-muted">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* H. Property management CTA */}
      <section className="on-dark relative isolate overflow-hidden bg-ocean-900">
        <SmartImage
          src={media.homeManagement.src}
          alt={media.homeManagement.alt}
          width={1920}
          height={900}
          wrapperClassName="!absolute inset-0 -z-10"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ocean-900/90 via-ocean-900/70 to-ocean-900/30" aria-hidden="true" />
        <div className="container-x py-28 md:py-40">
          <Reveal className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Property management</p>
            <h2 className="mt-5 text-[2.4rem] leading-[1.05] text-ivory md:text-4xl">Let MADZO Take Care of Your Property.</h2>
            <p className="mt-6 text-lg text-ivory/85">
              Tenant sourcing, rent administration, maintenance and regular reporting for villas, homes and apartments, so your property is cared for
              whether you are in Kilifi, Nairobi or overseas.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/property-management" className="btn btn-light">
                Explore property management
              </Link>
              <Link to="/property-management#management-form" className="btn btn-outline-light">
                Request a proposal
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* I. Testimonials */}
      <section className="section">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="Client voices"
            title="In their words."
            intro={<p className="text-base">The testimonials below are samples that show how client feedback will appear on this site.</p>}
          />
          <ul className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0">
            {testimonials.data?.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 60} className="w-[85%] shrink-0 snap-center sm:w-[60%] md:w-auto">
                <TestimonialCard t={t} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* J. Contact */}
      <section className="section bg-sand-200" aria-labelledby="home-contact">
        <div className="container-x grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Contact</p>
            <h2 id="home-contact" className="mt-4 text-[2.25rem] leading-[1.08] md:text-3xl">
              Let’s talk about your coastal plans.
            </h2>
            <p className="mt-5 max-w-md text-lg text-ink-muted">
              Whether you are buying, selling, letting or simply exploring, we are glad to help. Karibu.
            </p>
            <div className="mt-10">
              <ContactDetails />
            </div>
          </div>
          <div className="rounded bg-ivory p-6 shadow-card sm:p-10">
            <h3 className="text-2xl">Send us a message</h3>
            <p className="mb-8 mt-2 text-sm text-ink-muted">We usually reply within one working day.</p>
            <Suspense fallback={<div className="h-[520px] animate-pulse rounded bg-sand-100" aria-hidden="true" />}>
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}

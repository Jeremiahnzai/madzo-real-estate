import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { SmartImage } from '@/components/ui/SmartImage';
import { Reveal } from '@/components/ui/Reveal';
import { ServiceIcon } from '@/components/ui/Icon';
import { useAsync } from '@/hooks/useAsync';
import { getServices } from '@/services/api';
import { media } from '@/config/media';
import { cn } from '@/lib/cn';

export default function Services() {
  const { data: services } = useAsync(getServices, [], 'services');
  return (
    <>
      <Seo
        title="Real Estate Services — Sales, Lettings, Management & Advisory"
        description="Land and property sales, acquisition, lettings, property management, marketing, consultancy and investment advice on the Kenyan Coast."
        image={media.services.src}
      />
      <PageHero
        eyebrow="Services"
        title="Everything coastal property needs, in one place."
        intro="Ten services, one local team. Where formal valuations or legal work are needed, we work alongside registered valuers and advocates."
        image={media.services.src}
        imageAlt={media.services.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
      />

      <nav aria-label="Services on this page" className="sticky top-[var(--header-h,112px)] z-30 border-b border-sand-200 bg-ivory/95 backdrop-blur">
        <ul className="container-x no-scrollbar flex min-h-[52px] gap-6 overflow-x-auto py-4 text-xs font-semibold uppercase tracking-wide2 text-ink-muted">
          {services?.map((s) => (
            <li key={s.slug} className="shrink-0">
              <a href={`#${s.slug}`} className="hover:text-ocean-900">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* min-h reserves space while services load, so the footer doesn't jump into view and back. */}
      <div className="min-h-screen py-12 md:py-20">
        {services?.map((s, i) => (
          <section key={s.slug} id={s.slug} aria-labelledby={`${s.slug}-title`} className="scroll-mt-[calc(var(--header-h,112px)+72px)] py-12 md:py-16">
            <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={cn(i % 2 === 1 && 'lg:order-2')}>
                <SmartImage src={s.image} alt="" width={1200} height={800} sizes="(min-width:1024px) 50vw, 100vw" wrapperClassName="aspect-[3/2] rounded" />
              </Reveal>
              <Reveal>
                <div className="flex items-center gap-4">
                  <ServiceIcon name={s.icon} size={28} className="text-bronze-700" />
                  <span className="font-display text-lg text-bronze-700">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h2 id={`${s.slug}-title`} className="mt-5 text-[2.2rem] leading-tight md:text-[2.6rem]">
                  {s.title}
                </h2>
                <p className="mt-5 text-lg text-ink-muted">{s.description}</p>
                {s.note && (
                  <p className="mt-5 flex gap-3 rounded-sm bg-sand-100 px-4 py-3 text-sm text-ocean-900">
                    <Info size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze-700" aria-hidden="true" />
                    {s.note}
                  </p>
                )}
                <Link to={`/contact?service=${encodeURIComponent(s.title)}#contact-form`} className="link-underline mt-8">
                  Get in touch about {s.title.toLowerCase()} <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              </Reveal>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

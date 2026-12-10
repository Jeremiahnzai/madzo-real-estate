import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Handshake, MapPinned, ShieldCheck, UserRound, Scale } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SmartImage } from '@/components/ui/SmartImage';
import { Reveal } from '@/components/ui/Reveal';
import { media } from '@/config/media';

const values = [
  { Icon: ShieldCheck, title: 'Professionalism', text: 'Punctual, prepared and courteous, from the first call to the final handover.' },
  { Icon: Eye, title: 'Transparency', text: 'Honest descriptions, clear fees and early involvement of advocates and registered valuers.' },
  { Icon: MapPinned, title: 'Local knowledge', text: 'Day-to-day experience of the coast’s neighbourhoods, roads, beaches and communities.' },
  { Icon: Handshake, title: 'Long-term relationships', text: 'We measure success by the clients who come back and the friends they send to us.' },
];

const why = [
  'A coastal team based in Bofa, not a distant head office',
  'Sales, lettings and management under one roof',
  'Careful, honest property descriptions',
  'Introductions to advocates and registered valuers early on',
  'Clear communication by WhatsApp, phone and email',
  'Advice shaped to your plans, not to a quick sale',
];

export default function About() {
  return (
    <>
      <Seo
        title="About MADZO Real Estate — Bofa, Kilifi"
        description="MADZO Real Estate is a coastal real estate agency based in Bofa, Kilifi. Our story, mission and values, and guidance for international investors."
        image={media.about.src}
      />
      <PageHero
        eyebrow="About MADZO"
        title="A coastal agency, built on trust."
        intro="We help people buy, sell, let and care for land and property along the Kenyan Coast, with patience, clarity and local knowledge."
        image={media.about.src}
        imageAlt={media.about.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
      />

      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <Reveal>
            <SmartImage src={media.aboutStory.src} alt={media.aboutStory.alt} width={1000} height={1250} sizes="(min-width:1024px) 50vw, 100vw" wrapperClassName="aspect-[4/5] rounded" />
          </Reveal>
          <div className="lg:pt-10">
            <SectionHeading
              eyebrow="Our story"
              title="From Bofa, for the whole coast."
              intro={
                <>
                  <p>
                    MADZO Real Estate began with a simple observation: buying or letting property on the coast should not feel uncertain. Too often, buyers and
                    landowners were left without clear information, reliable follow-up or someone local they could trust.
                  </p>
                  <p className="mt-4">
                    From our base in Bofa, just north of Kilifi Creek, we set out to do things differently, with honest listings, careful guidance and a
                    personal service that continues long after a sale or tenancy begins.
                  </p>
                </>
              }
            />
            <Reveal className="mt-12 border-l-2 border-bronze-500 pl-6">
              <p className="eyebrow">Our mission</p>
              <p className="mt-3 font-display text-[1.8rem] leading-snug text-ocean-900">
                To help our clients make confident, well-informed property decisions on the Kenyan Coast, and to build lasting value for them and for the communities we
                work in.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-sand-100">
        <div className="container-x">
          <SectionHeading eyebrow="Our values" title="What we stand for." />
          <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 60} className="border-t border-sand-300 pt-8">
                <Icon size={24} strokeWidth={1.25} className="text-bronze-700" aria-hidden="true" />
                <h3 className="mt-5 text-[1.6rem]">{title}</h3>
                <p className="mt-2 text-ink-muted">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <SectionHeading eyebrow="Why choose MADZO" title="Six reasons clients work with us." />
          <ul className="grid gap-4">
            {why.map((w, i) => (
              <Reveal as="li" key={w} delay={i * 40} className="flex items-baseline gap-5 border-b border-sand-200 pb-4">
                <span className="font-display text-lg text-bronze-700">0{i + 1}</span>
                <span className="text-lg text-ocean-900">{w}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-sand-200" aria-labelledby="team">
        <div className="container-x">
          <SectionHeading eyebrow="Our team" title="The people behind MADZO." intro="Team profiles will be added here soon." />
          <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className="rounded bg-ivory p-8 text-center shadow-card">
                <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-sand-200 text-ocean-700">
                  <UserRound size={36} strokeWidth={1} aria-hidden="true" />
                </span>
                <p className="mt-6 font-display text-2xl text-ocean-900">Team profile coming soon</p>
                <p className="mt-2 text-sm text-ink-muted">Placeholder — to be replaced with a real team member.</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="investors">
        <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal>
            <SmartImage src={media.aboutInvestors.src} alt={media.aboutInvestors.alt} width={1200} height={900} sizes="(min-width:1024px) 45vw, 100vw" wrapperClassName="aspect-[4/3] rounded" />
          </Reveal>
          <div>
            <p className="eyebrow">General information</p>
            <h2 id="investors" className="mt-4 text-[2.25rem] leading-[1.08] md:text-3xl">
              Buying on the Coast — International Investors
            </h2>
            <div className="mt-6 space-y-4 text-ink-muted">
              <p>
                Under Article 65 of the Constitution of Kenya, people who are not Kenyan citizens can generally hold land only on a leasehold basis, for a term of
                up to 99 years. Freehold interests are generally reserved for citizens.
              </p>
              <p>
                Whoever you are, always carry out an official search at the relevant land registry and work with an independent advocate before paying any money or
                signing an agreement. Some land, including agricultural land, may need additional consents.
              </p>
            </div>
            <p className="mt-6 flex gap-3 rounded-sm bg-sand-100 px-4 py-3 text-sm text-ocean-900">
              <Scale size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze-700" aria-hidden="true" />
              This is general information, not legal advice. Please take advice from a registered advocate on your own circumstances.
            </p>
            <Link to="/contact?service=Real%20Estate%20Consultancy#contact-form" className="link-underline mt-8">
              Talk to us about investing <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

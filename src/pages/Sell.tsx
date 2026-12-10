import { Camera, ClipboardCheck, Handshake, MapPinned, Megaphone, ShieldCheck } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { ListingForm } from '@/components/forms/ListingForm';
import { media } from '@/config/media';

const why = [
  { Icon: MapPinned, title: 'Local reach and knowledge', text: 'We know coastal buyers and tenants, and what they are looking for at each price point.' },
  { Icon: Camera, title: 'Presentation that does the work', text: 'Professional photography and considered descriptions that show a property at its best.' },
  { Icon: ShieldCheck, title: 'Honest, realistic pricing', text: 'Market appraisals based on comparable coastal property, with formal valuations through registered valuers if needed.' },
  { Icon: Handshake, title: 'Qualified buyers only', text: 'We screen enquiries before viewings, so your time goes to serious buyers and tenants.' },
];

const steps = [
  { Icon: ClipboardCheck, title: 'Tell us about it', text: 'Share the basics using the form below. We will call to learn more and arrange a visit.' },
  { Icon: Camera, title: 'Visit and appraisal', text: 'We walk the property with you, discuss pricing and documents, and agree terms in writing.' },
  { Icon: Megaphone, title: 'Market and complete', text: 'We market the property, host viewings, negotiate and coordinate with advocates through to completion.' },
];

export default function Sell() {
  return (
    <>
      <Seo
        title="Sell or Let Your Coastal Property"
        description="List land, villas or homes with MADZO Real Estate. Local marketing, qualified buyers and careful coordination along the Kenyan Coast."
        image={media.sell.src}
      />
      <PageHero
        eyebrow="Sell or let with MADZO"
        title="List your property with people who know this coast."
        intro="Land, villas, homes and apartments from Mtwapa to Malindi. Request a free market appraisal and an honest view of what your property could achieve."
        image={media.sell.src}
        imageAlt={media.sell.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sell' }]}
      >
        <a href="#list-your-property" className="btn btn-light mt-10">
          Request an appraisal
        </a>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Why list with MADZO" title="Careful marketing. Serious buyers. No pressure." />
          <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 60}>
                <Icon size={26} strokeWidth={1.25} className="text-bronze-700" aria-hidden="true" />
                <h3 className="mt-5 text-[1.5rem]">{title}</h3>
                <p className="mt-2 text-ink-muted">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-sand-100">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="Three simple steps." align="center" />
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 80} className="relative rounded bg-ivory p-8 shadow-card">
                <span className="font-display text-5xl text-bronze-500" aria-hidden="true">
                  {i + 1}
                </span>
                <Icon size={22} strokeWidth={1.25} className="absolute right-8 top-10 text-ocean-700" aria-hidden="true" />
                <h3 className="mt-4 text-[1.6rem]">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </h3>
                <p className="mt-2 text-ink-muted">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="list-your-property" className="section scroll-mt-24">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading
              eyebrow="List your property"
              title="Tell us about your property."
              intro="There is no obligation and no fee for an initial appraisal. We will be in touch within one working day."
            />
            <p className="mt-8 border-l-2 border-bronze-500 pl-5 text-sm text-ink-muted">
              Formal valuations are carried out by registered valuers, and transfers are handled by your advocate. We coordinate both.
            </p>
          </div>
          <div className="rounded bg-white p-6 shadow-card sm:p-10">
            <ListingForm />
          </div>
        </div>
      </section>
    </>
  );
}

import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { ContactDetails } from '@/components/sections/ContactDetails';
import { ContactForm } from '@/components/forms/ContactForm';
import { PinMap } from '@/components/map/LazyMaps';
import { site } from '@/config/site';
import { media } from '@/config/media';
import { googleMapsLink } from '@/lib/links';

export default function Contact() {
  const [params] = useSearchParams();
  const service = params.get('service') ?? '';
  const propertyId = params.get('property') ?? '';
  return (
    <>
      <Seo
        title="Contact MADZO Real Estate — Bofa, Kilifi"
        description="Call, WhatsApp or email MADZO Real Estate in Bofa, Kilifi, or send an enquiry about buying, selling, letting or managing coastal property."
        image={media.contact.src}
      />
      <PageHero
        eyebrow="Contact"
        title="Karibu. Let’s talk."
        intro="Whether you are buying, selling, letting or simply exploring the coast, we would be glad to hear from you."
        image={media.contact.src}
        imageAlt={media.contact.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="section">
        <div className="container-x grid gap-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl">Get in touch</h2>
            <p className="mb-10 mt-3 text-ink-muted">We usually reply within one working day.</p>
            <ContactDetails />
          </div>
          <div id="contact-form" className="scroll-mt-28 rounded bg-white p-6 shadow-card sm:p-10">
            <h2 className="text-3xl">Send an enquiry</h2>
            <p className="mb-8 mt-2 text-ink-muted">Tell us a little about what you are looking for.</p>
            {/* key forces fresh defaults when arriving from a different service link */}
            <ContactForm key={`${service}|${propertyId}`} defaultService={service} defaultPropertyId={propertyId} />
          </div>
        </div>
      </section>

      <section id="office-map" aria-labelledby="office-title" className="bg-sand-100 pb-24 pt-16">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 id="office-title" className="text-3xl">
                Our office
              </h2>
              <p className="mt-2 text-ink-muted">{site.contact.addressLines.join(', ')}</p>
            </div>
            <a href={googleMapsLink(site.office.lat, site.office.lng)} target="_blank" rel="noopener noreferrer" className="link-underline text-sm">
              Open in Google Maps
            </a>
          </div>
          <p className="mt-4 inline-block rounded-sm bg-ivory px-3 py-2 text-sm font-semibold text-ocean-900">{site.office.label}</p>
          <div className="mt-4 h-[380px] overflow-hidden rounded shadow-card md:h-[460px]">
            <PinMap lat={site.office.lat} lng={site.office.lng} label={`MADZO Real Estate — ${site.office.label}`} zoom={14} variant="office" />
          </div>
        </div>
      </section>
    </>
  );
}

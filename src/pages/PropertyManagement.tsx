import { Building2, CalendarCheck, ClipboardList, FileBarChart, Hammer, Home, Users, Wallet } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { Accordion } from '@/components/ui/Accordion';
import { SmartImage } from '@/components/ui/SmartImage';
import { ManagementForm } from '@/components/forms/ManagementForm';
import { media } from '@/config/media';

const blocks = [
  { Icon: Home, title: 'Residential management', text: 'Villas, family homes, cottages and apartments, let long-term or furnished.' },
  { Icon: Building2, title: 'Commercial management', text: 'Shops, offices and mixed-use buildings, with tenancy and service-charge administration.' },
  { Icon: Users, title: 'Tenant sourcing & vetting', text: 'Marketing, viewings, reference and identity checks, and a clear tenancy agreement prepared with your advocate.' },
  { Icon: Wallet, title: 'Rent collection administration', text: 'Invoicing, reminders and reconciliation, with rent paid into your nominated account.' },
  { Icon: Hammer, title: 'Maintenance coordination', text: 'Trusted local fundis for repairs and upkeep, with quotes approved by you before work begins.' },
  { Icon: CalendarCheck, title: 'Inspections & supervision', text: 'Scheduled inspections, check-in and check-out reports, and supervision of works on site.' },
  { Icon: ClipboardList, title: 'Occupancy management', text: 'Renewals, notices and turnover handled promptly to keep vacancies short.' },
  { Icon: FileBarChart, title: 'Landlord reporting', text: 'A clear monthly statement of rent, expenses and issues, with photos after each inspection.' },
];

const steps = [
  { title: 'Consultation', text: 'We discuss your property, your goals and how involved you want to be.' },
  { title: 'Property visit', text: 'We inspect the property, note any work needed and suggest a realistic rent.' },
  { title: 'Agreement', text: 'We agree a written management agreement with clear fees and responsibilities.' },
  { title: 'Ongoing care', text: 'We find tenants, manage the day-to-day and report to you every month.' },
];

const faqs = [
  {
    q: 'Which areas do you manage properties in?',
    a: 'We focus on Kilifi County, including Bofa, Kilifi town, Watamu, Malindi, Vipingo and Mtwapa. If your property is elsewhere on the coast, ask us. We may be able to help or refer you.',
  },
  {
    q: 'How are your management fees structured?',
    a: 'Fees depend on the type of property, the number of units and the services you choose. We set them out clearly in a written proposal before you commit, with no hidden charges.',
  },
  {
    q: 'I live abroad. How will I know what is happening?',
    a: 'You will receive a monthly statement and photo updates after inspections, and you can reach us by WhatsApp, phone or email. Repairs above an agreed amount always need your approval.',
  },
  {
    q: 'Do you manage holiday rentals?',
    a: 'We focus on long-term and furnished monthly lets. For holiday homes we can arrange caretaking, maintenance and inspections between your own stays.',
  },
  {
    q: 'Who prepares the tenancy agreement?',
    a: 'We prepare the commercial terms and work with your advocate, or one we can introduce, on the formal tenancy agreement.',
  },
];

export default function PropertyManagement() {
  return (
    <>
      <Seo
        title="Property Management on the Kenyan Coast"
        description="Tenant sourcing, rent administration, maintenance and landlord reporting for villas, homes and apartments in Kilifi, Watamu, Malindi, Vipingo and Mtwapa."
        image={media.management.src}
      />
      <PageHero
        eyebrow="Property management"
        title="Your property, cared for as if it were our own."
        intro="Local, reliable management for landlords at home and abroad, from tenant sourcing to monthly reporting."
        image={media.management.src}
        imageAlt={media.management.alt}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Property Management' }]}
        size="lg"
      >
        <a href="#management-form" className="btn btn-light mt-10">
          Request a proposal
        </a>
      </PageHero>

      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            eyebrow="For landlords"
            title="Peace of mind, wherever you are."
            intro={
              <>
                <p>
                  Owning property on the coast should be a pleasure, not a worry. Many of our landlords live in Nairobi or overseas. They rely on us to find good
                  tenants, keep the property in good order and tell them clearly what is happening.
                </p>
                <p className="mt-4">
                  We keep things simple: one point of contact, written agreements, approved spending and a monthly report you can read in two minutes.
                </p>
              </>
            }
          />
          <Reveal>
            <SmartImage src={media.managementBand.src} alt={media.managementBand.alt} width={1200} height={900} sizes="(min-width:1024px) 50vw, 100vw" wrapperClassName="aspect-[4/3] rounded" />
          </Reveal>
        </div>
      </section>

      <section className="section bg-sand-100">
        <div className="container-x">
          <SectionHeading eyebrow="What we manage" title="Eight ways we look after your property." />
          <ul className="mt-14 grid gap-px overflow-hidden rounded border border-sand-200 bg-sand-200 sm:grid-cols-2 lg:grid-cols-4">
            {blocks.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={(i % 4) * 60} className="bg-ivory p-8">
                <Icon size={24} strokeWidth={1.25} className="text-bronze-700" aria-hidden="true" />
                <h3 className="mt-5 text-[1.45rem] leading-tight">{title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="Four steps to a well-run property." align="center" />
          <ol className="relative mt-16 grid gap-10 md:grid-cols-4">
            <span className="absolute left-0 right-0 top-6 hidden h-px bg-sand-300 md:block" aria-hidden="true" />
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80} className="relative">
                <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-bronze-500 bg-ivory font-display text-xl text-ocean-900">
                  {i + 1}
                </span>
                <h3 className="mt-6 text-[1.5rem]">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-2 text-ink-muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="on-dark bg-ocean-900 py-20 text-center text-ivory md:py-28">
        <div className="container-x">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-[2.4rem] leading-[1.05] text-ivory md:text-4xl">Let MADZO Take Care of Your Property.</h2>
            <a href="#management-form" className="btn btn-light mt-10">
              Start with a free consultation
            </a>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Questions" title="Frequently asked." />
            <div className="mt-10">
              <Accordion items={faqs} />
            </div>
          </div>
          <div id="management-form" className="scroll-mt-28">
            <div className="rounded bg-white p-6 shadow-card sm:p-10">
              <h2 className="text-3xl">Management enquiry</h2>
              <p className="mb-8 mt-2 text-ink-muted">Tell us about your property and we will prepare a proposal.</p>
              <ManagementForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import { Link } from 'react-router-dom';
import { Seo } from '@/components/ui/Seo';
import { PageHero } from '@/components/ui/PageHero';
import { site } from '@/config/site';
import { media } from '@/config/media';

type Kind = 'privacy' | 'terms';

const content: Record<Kind, { title: string; intro: string; sections: { h: string; p: string[] }[] }> = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'How MADZO Real Estate collects and uses your personal information.',
    sections: [
      {
        h: 'Who we are',
        p: [`${site.legalName} is a real estate agency based in Bofa, Kilifi, Kenya. We are the data controller for personal information collected through this website.`],
      },
      {
        h: 'What we collect',
        p: [
          'When you send an enquiry, request a valuation or ask about property management, we collect the details you provide: your name, email address, phone number, the property or service you are interested in, and your message.',
          'We do not use advertising cookies. If analytics are added in future, this policy will be updated first.',
        ],
      },
      {
        h: 'How we use it',
        p: [
          'We use your information only to respond to your enquiry, arrange viewings and provide the services you ask for. We do not sell your information.',
          'Where a transaction requires it, and with your agreement, we may share relevant details with your advocate, a registered valuer or the other party’s agent.',
        ],
      },
      {
        h: 'Your rights',
        p: [
          'Under Kenya’s Data Protection Act, 2019, you may ask to access, correct or delete the personal information we hold about you, and you may object to its use. To do so, contact us using the details below.',
          'If you are not satisfied with our response, you may complain to the Office of the Data Protection Commissioner.',
        ],
      },
      { h: 'Retention', p: ['We keep enquiry records only for as long as needed to respond and to meet legal and accounting obligations.'] },
      { h: 'Contact', p: [`Email ${site.contact.email} or call ${site.contact.phoneDisplay}.`] },
    ],
  },
  terms: {
    title: 'Terms of Use',
    intro: 'The terms that apply when you use this website.',
    sections: [
      {
        h: 'Information on this site',
        p: [
          'Listings, prices, descriptions, maps and testimonials on this preview site are demonstration content and do not describe real properties or real clients.',
          'Once live, listing information is provided in good faith but does not form part of any contract. Buyers and tenants should verify all details, including title, boundaries and approvals, through an official search and an independent advocate.',
        ],
      },
      {
        h: 'Not legal or financial advice',
        p: [
          'General information on this site, including notes on buying land as a non-citizen, is not legal, tax or financial advice. Formal valuations are carried out by registered valuers, and legal work by registered advocates.',
        ],
      },
      { h: 'Images', p: ['Photographs on this preview site are illustrative stock images and are not photographs of the listed properties.'] },
      { h: 'Governing law', p: ['These terms are governed by the laws of Kenya.'] },
    ],
  },
};

export default function Legal({ kind }: { kind: Kind }) {
  const c = content[kind];
  return (
    <>
      <Seo title={c.title} description={c.intro} />
      <PageHero title={c.title} intro={c.intro} image={media.legal.src} imageAlt={media.legal.alt} crumbs={[{ label: 'Home', to: '/' }, { label: c.title }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <p className="rounded-sm bg-sand-100 px-4 py-3 text-sm text-ocean-900">
            <strong className="font-semibold">Placeholder:</strong> this page is a starting draft and must be reviewed by MADZO’s advocate before launch.
          </p>
          <div className="mt-12 space-y-12">
            {c.sections.map((s) => (
              <section key={s.h}>
                <h2 className="text-2xl">{s.h}</h2>
                {s.p.map((para) => (
                  <p key={para} className="mt-4 text-ink-muted">
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>
          <p className="mt-16 text-sm text-ink-muted">
            Questions? <Link to="/contact" className="font-semibold text-ocean-900 underline underline-offset-4">Contact us</Link>.
          </p>
        </div>
      </section>
    </>
  );
}

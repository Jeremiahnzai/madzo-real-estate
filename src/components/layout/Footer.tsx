import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { mailLink, telLink, whatsappLink } from '@/lib/links';
import { WhatsAppGlyph } from './WhatsAppFloat';

const quick = [
  { to: '/about', label: 'About MADZO' },
  { to: '/sell', label: 'List your property' },
  { to: '/property-management', label: 'Property management' },
  { to: '/contact', label: 'Contact' },
];
const categories = [
  { to: '/properties?purpose=buy', label: 'Properties for sale' },
  { to: '/properties?purpose=rent', label: 'Properties to rent' },
  { to: '/properties?type=beachfront-land', label: 'Beachfront land' },
  { to: '/properties?type=villa', label: 'Villas' },
  { to: '/properties?type=land', label: 'Land & plots' },
];
const serviceLinks = [
  { slug: 'land-sales', label: 'Land Sales' },
  { slug: 'lettings-rentals', label: 'Lettings & Rentals' },
  { slug: 'valuation-advisory', label: 'Valuation & Advisory' },
  { slug: 'consultancy', label: 'Consultancy' },
  { slug: 'investment-opportunities', label: 'Investment' },
];

const socials = [
  { href: site.social.instagram, label: 'Instagram', Icon: Instagram },
  { href: site.social.facebook, label: 'Facebook', Icon: Facebook },
  { href: site.social.linkedin, label: 'LinkedIn', Icon: Linkedin },
  { href: site.social.youtube, label: 'YouTube', Icon: Youtube },
];

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-bronze-300">{title}</h2>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}

const linkCls = 'text-ivory/75 transition-colors hover:text-ivory';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark bg-ocean-900 text-ivory">
      <div className="container-x grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/">
            <Logo tone="light" />
            <span className="sr-only"> — home</span>
          </Link>
          <p className="mt-6 max-w-sm text-sm text-ivory/75">
            Coastal land and property specialists based in Bofa, Kilifi. Sales, lettings and property management along the Kenyan Coast.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3 text-ivory/75">
              <MapPin size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-bronze-500" aria-hidden="true" />
              <span>{site.contact.addressLines.join(', ')}</span>
            </li>
            <li>
              <a href={telLink()} className={`flex gap-3 ${linkCls}`}>
                <Phone size={18} strokeWidth={1.5} className="shrink-0 text-bronze-500" aria-hidden="true" />
                {site.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={mailLink()} className={`flex gap-3 ${linkCls}`}>
                <Mail size={18} strokeWidth={1.5} className="shrink-0 text-bronze-500" aria-hidden="true" />
                {site.contact.email}
              </a>
            </li>
            <li>
              <a href={whatsappLink('Hello MADZO, I have an enquiry.')} target="_blank" rel="noopener noreferrer" className={`flex gap-3 ${linkCls}`}>
                <span className="shrink-0 text-bronze-500">
                  <WhatsAppGlyph size={18} />
                </span>
                WhatsApp us
              </a>
            </li>
          </ul>
        </div>
        <Col title="Quick links">
          {quick.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
        </Col>
        <Col title="Properties">
          {categories.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
        </Col>
        <Col title="Services">
          {serviceLinks.map((l) => (
            <li key={l.slug}>
              <Link to={`/services#${l.slug}`} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/services" className={linkCls}>
              All services →
            </Link>
          </li>
        </Col>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-6 py-8 text-xs text-ivory/65 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span suppressHydrationWarning>© {year} MADZO Real Estate</span>
            <span>{site.earbRegistration}</span>
            <Link to="/privacy" className="hover:text-ivory">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-ivory">
              Terms of Use
            </Link>
          </div>
          <div className="flex items-center gap-1">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={`${label}${href === '#' ? ' (coming soon)' : ''}`}
                title={href === '#' ? `${label} — coming soon` : label}
                onClick={(e) => href === '#' && e.preventDefault()}
                className="inline-flex h-10 w-10 items-center justify-center rounded text-ivory/70 hover:bg-white/10 hover:text-ivory"
              >
                <Icon size={18} strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

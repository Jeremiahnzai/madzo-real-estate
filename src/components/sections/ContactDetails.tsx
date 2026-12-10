import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { site } from '@/config/site';
import { googleMapsLink, mailLink, telLink, whatsappLink } from '@/lib/links';
import { WhatsAppGlyph } from '@/components/layout/WhatsAppFloat';
import { cn } from '@/lib/cn';

export function ContactDetails({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const light = tone === 'light';
  const muted = light ? 'text-ivory/75' : 'text-ink-muted';
  const strong = light ? 'text-ivory' : 'text-ocean-900';
  const icon = light ? 'text-bronze-500' : 'text-bronze-700';
  const row = 'flex gap-4';
  return (
    <div className="space-y-7">
      <div className={row}>
        <MapPin size={20} strokeWidth={1.5} className={cn('mt-1 shrink-0', icon)} aria-hidden="true" />
        <div>
          <p className={cn('font-semibold', strong)}>{site.legalName}</p>
          <address className={cn('not-italic', muted)}>{site.contact.addressLines.join(', ')}</address>
          <a
            href={googleMapsLink(site.office.lat, site.office.lng)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('mt-1 inline-block text-sm underline underline-offset-4', strong)}
          >
            Open in Google Maps
          </a>
          <p className={cn('mt-1 text-xs', muted)}>{site.office.label}</p>
        </div>
      </div>
      <div className={row}>
        <Phone size={20} strokeWidth={1.5} className={cn('mt-1 shrink-0', icon)} aria-hidden="true" />
        <div>
          <p className={cn('text-xs font-semibold uppercase tracking-widest', muted)}>Phone</p>
          <a href={telLink()} className={cn('text-lg font-semibold hover:underline', strong)}>
            {site.contact.phoneDisplay}
          </a>
        </div>
      </div>
      <div className={row}>
        <span className={cn('mt-1 shrink-0', icon)}>
          <WhatsAppGlyph size={20} />
        </span>
        <div>
          <p className={cn('text-xs font-semibold uppercase tracking-widest', muted)}>WhatsApp</p>
          <a
            href={whatsappLink('Hello MADZO, I have an enquiry.')}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('text-lg font-semibold hover:underline', strong)}
          >
            Message us on WhatsApp
          </a>
        </div>
      </div>
      <div className={row}>
        <Mail size={20} strokeWidth={1.5} className={cn('mt-1 shrink-0', icon)} aria-hidden="true" />
        <div>
          <p className={cn('text-xs font-semibold uppercase tracking-widest', muted)}>Email</p>
          <a href={mailLink('Enquiry via website')} className={cn('break-all text-lg font-semibold hover:underline', strong)}>
            {site.contact.email}
          </a>
        </div>
      </div>
      <div className={row}>
        <Clock size={20} strokeWidth={1.5} className={cn('mt-1 shrink-0', icon)} aria-hidden="true" />
        <div>
          <p className={cn('text-xs font-semibold uppercase tracking-widest', muted)}>Office hours</p>
          <dl className={cn('mt-1 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm', muted)}>
            {site.contact.hours.map((h) => (
              <div key={h.days} className="contents">
                <dt>{h.days}</dt>
                <dd className={strong}>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

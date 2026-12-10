import { site } from '@/config/site';

export const whatsappLink = (message?: string) =>
  `https://wa.me/${site.contact.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const propertyWhatsappMessage = (title: string, ref: string, url: string) =>
  `Hello MADZO, I'm interested in ${title} (Ref: ${ref}). ${url}`;

export const telLink = () => `tel:${site.contact.phoneHref}`;
export const mailLink = (subject?: string) =>
  `mailto:${site.contact.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

export const googleMapsLink = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

/** Absolute public URL for a path, using the configured production domain. */
export const absoluteUrl = (path: string) => `${site.url.replace(/\/$/, '')}${path}`;

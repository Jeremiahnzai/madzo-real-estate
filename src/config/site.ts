/**
 * MADZO REAL ESTATE — site configuration.
 *
 * Every business detail that is not yet confirmed lives here as an obvious
 * placeholder. Replace these values before launch; nothing else in the
 * codebase hard-codes contact details.
 */

export const site = {
  name: 'MADZO Real Estate',
  legalName: 'MADZO REAL ESTATE',
  tagline: 'Premium coastal land and property on the Kenyan Coast',
  description:
    'Beachfront land, ocean-view plots, villas and property management along the Kenyan Coast. Based in Bofa, Kilifi.',

  /** Live address, used for canonical URLs, sitemap and share links. Change it when a custom domain is added. */
  url: 'https://madzo-real-estate.pages.dev',

  contact: {
    /** PLACEHOLDER — display format. */
    phoneDisplay: '+254 7XX XXX XXX',
    /** PLACEHOLDER — E.164 digits used in tel: links. */
    phoneHref: '+2547XXXXXXXX',
    /** PLACEHOLDER — WhatsApp number, digits only with country code (no +, no spaces). */
    whatsapp: '2547XXXXXXXX',
    /** PLACEHOLDER */
    email: 'hello@madzorealestate.example',
    addressLines: ['Bofa, Kilifi', 'Kilifi County, Kenya'],
    /** PLACEHOLDER — confirm office hours. */
    hours: [
      { days: 'Monday – Friday', time: '8:30 am – 5:30 pm' },
      { days: 'Saturday', time: '9:00 am – 1:00 pm' },
      { days: 'Sunday & public holidays', time: 'By appointment' },
    ],
  },

  /** PLACEHOLDER — approximate Bofa coordinates. Confirm the real office location. */
  office: {
    lat: -3.5925,
    lng: 39.87,
    label: 'Approximate office location — to be confirmed',
  },

  /** PLACEHOLDER — Estate Agents Registration Board number. */
  earbRegistration: 'EARB Reg. No. — to be confirmed',

  /** PLACEHOLDER — social profiles. '#' marks an account that does not exist yet. */
  social: {
    instagram: '#',
    facebook: '#',
    linkedin: '#',
    youtube: '#',
  },

  /**
   * DEMO MODE ONLY: front-end credentials for the admin preview, used when Supabase
   * isn't configured. With Supabase, staff sign in with their own Supabase Auth accounts.
   */
  demoAdmin: {
    email: 'admin@madzo.demo',
    password: 'madzo-demo-2026',
  },

  /** Default share image (Open Graph). Replace with MADZO's own photography. */
  ogImage: 'https://images.unsplash.com/photo-1542641734-3b824eaabad0?w=1200&h=630&fit=crop&q=80&auto=format',
} as const;

export type SiteConfig = typeof site;

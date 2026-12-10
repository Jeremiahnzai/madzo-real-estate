import type { ServiceInfo } from '@/types';
import { img } from './images';

export const services: ServiceInfo[] = [
  {
    slug: 'land-sales',
    title: 'Land Sales',
    short: 'Beachfront, ocean-view and residential land along the coast.',
    description:
      'We source, inspect and present land across Kilifi County and the wider coast, from eighth-acre plots to development-scale parcels. Every plot is walked, photographed and described honestly before it is listed.',
    icon: 'Map',
    image: img.aerialGreenShore,
  },
  {
    slug: 'property-sales',
    title: 'Property Sales',
    short: 'Villas, homes and apartments, presented with care.',
    description:
      'From Swahili-style villas to family homes and apartments, we handle viewings, negotiations and coordination through to completion, so buyers and sellers always know where things stand.',
    icon: 'Home',
    image: img.swahiliVillasPool,
  },
  {
    slug: 'land-acquisition',
    title: 'Land Acquisition',
    short: 'Finding the right parcel for your brief.',
    description:
      'Tell us what you need: size, frontage, budget, purpose. We search on your behalf, including off-market opportunities, and shortlist only land worth your time.',
    icon: 'Compass',
    image: img.coastalBush,
  },
  {
    slug: 'property-management',
    title: 'Property Management',
    short: 'Tenants, rent, maintenance and reporting handled for you.',
    description:
      'For owners at home or abroad, we look after tenants, collections administration, inspections and maintenance, with clear monthly reporting.',
    icon: 'KeyRound',
    image: img.makutiPavilionPool,
  },
  {
    slug: 'lettings-rentals',
    title: 'Lettings & Rentals',
    short: 'Long-term and furnished lets, carefully matched.',
    description:
      'We market rental homes, vet applicants, prepare tenancy agreements with your advocate and manage check-in, so the right tenant moves in on the right terms.',
    icon: 'DoorOpen',
    image: img.thatchedPath,
  },
  {
    slug: 'property-marketing',
    title: 'Property Marketing',
    short: 'Editorial photography and targeted reach.',
    description:
      'Professional photography, considered descriptions and targeted promotion to local, diaspora and international buyers present your property at its best.',
    icon: 'Camera',
    image: img.doorwayOcean,
  },
  {
    slug: 'consultancy',
    title: 'Real Estate Consultancy',
    short: 'Clear, local advice before you commit.',
    description:
      'Guidance on locations, pricing, land use and timing, drawn from day-to-day work on the coast. We help you weigh options before you spend.',
    icon: 'MessagesSquare',
    image: img.lamuSeafront,
  },
  {
    slug: 'valuation-advisory',
    title: 'Valuation & Advisory',
    short: 'Market appraisals, with formal valuations by registered valuers.',
    description:
      'We provide informal market appraisals based on comparable coastal transactions. Where a formal valuation is required, for lending, probate or sale, we coordinate with registered valuers.',
    icon: 'Scale',
    image: img.aerialReef,
    note: 'Formal valuations are carried out by registered valuers, not by MADZO alone.',
  },
  {
    slug: 'documentation',
    title: 'Documentation Assistance',
    short: 'Keeping paperwork organised, with your advocate.',
    description:
      'We help gather and organise the documents a transaction needs, such as searches, consents, sale agreements and transfers, working alongside your advocate at every step.',
    icon: 'FileText',
    image: img.carvedDoor,
    note: 'Legal and conveyancing work is carried out by registered advocates, not by MADZO alone.',
  },
  {
    slug: 'investment-opportunities',
    title: 'Investment Opportunities',
    short: 'Considered coastal opportunities for long-term investors.',
    description:
      'We share land and development opportunities suited to patient investors, with candid notes on risks, timelines and the approvals each would need.',
    icon: 'TrendingUp',
    image: img.aerialPalmBeach,
  },
];

export const serviceTitles = services.map((s) => s.title);

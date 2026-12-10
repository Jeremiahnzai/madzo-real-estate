import type { LocationInfo, PropertyTypeInfo, Testimonial } from '@/types';
import { img } from './images';

export const seedLocations: LocationInfo[] = [
  {
    name: 'Bofa',
    slug: 'bofa',
    image: img.aerialGreenShore,
    description:
      'A quiet stretch of white sand and reef lagoon just north of Kilifi Creek, and home to MADZO. Low-rise private homes, palms and an unhurried pace.',
    suits: 'Beachfront plots, private residences and boutique stays',
  },
  {
    name: 'Kilifi',
    slug: 'kilifi',
    image: img.dhow,
    description:
      'A creek-side county town with a growing community of families, professionals and creatives. Good schools and services sit within easy reach of the water.',
    suits: 'Residential plots, family homes and long-term lets',
  },
  {
    name: 'Watamu',
    slug: 'watamu',
    image: img.coastalPath,
    description:
      'Coral coves and a marine park give Watamu its reputation as one of the coast’s best-loved holiday villages. Swahili-style villas sit among the baobabs and palms.',
    suits: 'Villas, holiday homes and short-stay rentals',
  },
  {
    name: 'Malindi',
    slug: 'malindi',
    image: img.beachPalmsChairs,
    description:
      'A historic Swahili town with its own airport, long beaches and an established international community. Larger parcels are still available within reach of town.',
    suits: 'Investment land, larger parcels and holiday villas',
  },
  {
    name: 'Vipingo',
    slug: 'vipingo',
    image: img.aerialBeachOcean,
    description:
      'Rolling former sisal country close to the highway, with a coastline of quiet coves. Planned gated communities have made it a sought-after address.',
    suits: 'Ocean-view plots and gated-community homes',
  },
  {
    name: 'Mtwapa',
    slug: 'mtwapa',
    image: img.creekPier,
    description:
      'A lively creek-side town within commuting distance of Mombasa. Apartments and family homes sit close to schools, shops and the waterfront.',
    suits: 'Apartments, family homes and rental investments',
  },
];

export const seedPropertyTypes: PropertyTypeInfo[] = [
  { value: 'beachfront-land', label: 'Beachfront Land' },
  { value: 'land', label: 'Land' },
  { value: 'villa', label: 'Villa' },
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'commercial', label: 'Commercial' },
];

/** SAMPLE testimonials — not from real clients. Replace with verified ones before launch. */
export const seedTestimonials: Testimonial[] = [
  {
    id: 't1',
    name: 'Amina K.',
    context: 'Bought a plot in Vipingo',
    quote:
      'They walked the boundaries with us, explained every document in plain language and never once rushed us. We bought with confidence.',
    verified: false,
  },
  {
    id: 't2',
    name: 'Daniel M.',
    context: 'Landlord, Kilifi',
    quote:
      'I live in Nairobi and was nervous about managing a house on the coast. The monthly reports and quick repairs have made it simple.',
    verified: false,
  },
  {
    id: 't3',
    name: 'Sophie R.',
    context: 'Overseas buyer, Watamu',
    quote:
      'As a foreign buyer I needed someone patient and honest. MADZO introduced us to an advocate early and kept everything transparent.',
    verified: false,
  },
  {
    id: 't4',
    name: 'Hassan O.',
    context: 'Sold family land in Bofa',
    quote:
      'Calm, professional and genuinely local. They found the right buyer without the pressure we had experienced elsewhere.',
    verified: false,
  },
];

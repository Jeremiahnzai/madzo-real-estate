/**
 * Page imagery (heroes and editorial bands). Replace with MADZO photography
 * before launch. Listing images are edited per property in the admin dashboard.
 */
import { img } from '@/data/images';

export const media = {
  homeHero: { src: img.aerialPalmBeach, alt: 'Aerial view of a white-sand beach, coconut palms and the turquoise Indian Ocean' },
  homeAbout: { src: img.doorwayOcean, alt: 'Carved Swahili doorway opening onto a terrace and the sea' },
  homeManagement: { src: img.makutiPavilionPool, alt: 'Makuti-roofed pavilion beside a garden swimming pool' },
  properties: { src: img.aerialPalmsUmbrellas, alt: 'Aerial view of a palm-lined beach on the Kenyan coast' },
  sell: { src: img.swahiliHousePool, alt: 'Swahili-style house with arches and a pool among flowering trees' },
  management: { src: img.coastalResidencePool, alt: 'Coastal residence with a curved pool, surrounded by palms' },
  managementBand: { src: img.makutiLounge, alt: 'Shaded makuti lounge overlooking a tropical garden' },
  services: { src: img.pierTurquoise, alt: 'White sand, palms and a wooden jetty over turquoise water' },
  about: { src: img.swahiliVillasPool, alt: 'Swahili villas with makuti roofs above a pool and the sea' },
  aboutStory: { src: img.carvedDoorLantern, alt: 'Carved Swahili door with a brass lantern' },
  aboutInvestors: { src: img.dhow, alt: 'A traditional dhow sailing on calm water' },
  contact: { src: img.boatsTurquoise, alt: 'Small boats moored in turquoise water off a sandy beach' },
  notFound: { src: img.calmShore, alt: 'A quiet, empty shoreline at low tide' },
  legal: { src: img.wavesShore, alt: 'Gentle waves on a sandy shore' },
} as const;

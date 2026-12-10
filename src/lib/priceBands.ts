import type { Purpose } from '@/types';
import { formatKESCompact } from './format';

/** Price steps used by the listings min/max filters. */
export const priceSteps: Record<Purpose, number[]> = {
  buy: [2_500_000, 5_000_000, 10_000_000, 20_000_000, 30_000_000, 50_000_000, 75_000_000, 100_000_000],
  rent: [50_000, 75_000, 100_000, 150_000, 200_000, 250_000, 350_000],
};

export type PriceBand = { label: string; min?: number; max?: number };

/** Ranges used by the hero search. */
export const priceBands: Record<Purpose, PriceBand[]> = {
  buy: [
    { label: `Under ${formatKESCompact(5_000_000)}`, max: 5_000_000 },
    { label: 'KES 5M – 10M', min: 5_000_000, max: 10_000_000 },
    { label: 'KES 10M – 30M', min: 10_000_000, max: 30_000_000 },
    { label: 'KES 30M – 75M', min: 30_000_000, max: 75_000_000 },
    { label: 'Over KES 75M', min: 75_000_000 },
  ],
  rent: [
    { label: 'Under KES 75K / month', max: 75_000 },
    { label: 'KES 75K – 150K / month', min: 75_000, max: 150_000 },
    { label: 'KES 150K – 250K / month', min: 150_000, max: 250_000 },
    { label: 'Over KES 250K / month', min: 250_000 },
  ],
};

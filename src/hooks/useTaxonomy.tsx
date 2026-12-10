import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { LocationInfo, PropertyTypeInfo } from '@/types';
import { getLocations, getPropertyTypes } from '@/services/api';
import { useAsync } from './useAsync';
import { titleCase } from '@/lib/format';

type Taxonomy = {
  locations: LocationInfo[];
  types: PropertyTypeInfo[];
  typeLabel: (value: string) => string;
  locationBySlug: (slug: string) => LocationInfo | undefined;
};

const Ctx = createContext<Taxonomy | null>(null);

export function TaxonomyProvider({ children }: { children: ReactNode }) {
  const { data } = useAsync(() => Promise.all([getLocations(), getPropertyTypes()]), [], 'taxonomy');
  const value = useMemo<Taxonomy>(() => {
    const [locations = [], types = []] = data ?? [];
    return {
      locations,
      types,
      typeLabel: (v) => types.find((t) => t.value === v)?.label ?? titleCase(v),
      locationBySlug: (s) => locations.find((l) => l.slug === s.toLowerCase() || l.name.toLowerCase() === s.toLowerCase()),
    };
  }, [data]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTaxonomy() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTaxonomy must be used inside TaxonomyProvider');
  return v;
}

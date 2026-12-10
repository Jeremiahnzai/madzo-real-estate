import { lazy, Suspense, type ComponentProps } from 'react';
import { MapPin } from 'lucide-react';

const Maps = () => import('./LeafletMaps');
const PinMapLazy = lazy(() => Maps().then((m) => ({ default: m.PinMap })));
const PropertiesMapLazy = lazy(() => Maps().then((m) => ({ default: m.PropertiesMap })));

function MapFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-sand-200 text-ocean-700" role="status">
      <MapPin size={22} strokeWidth={1.25} className="animate-pulse" aria-hidden="true" />
      <span className="sr-only">Loading map…</span>
    </div>
  );
}

export function PinMap(props: ComponentProps<typeof PinMapLazy>) {
  return (
    <Suspense fallback={<MapFallback />}>
      <PinMapLazy {...props} />
    </Suspense>
  );
}

export function PropertiesMap(props: ComponentProps<typeof PropertiesMapLazy>) {
  return (
    <Suspense fallback={<MapFallback />}>
      <PropertiesMapLazy {...props} />
    </Suspense>
  );
}

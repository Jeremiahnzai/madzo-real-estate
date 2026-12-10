import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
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

/** Defers Leaflet and its tiles until the map is close to the viewport. */
function WhenNearViewport({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === 'undefined') return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={ref} className="h-full w-full">
      {near ? <Suspense fallback={<MapFallback />}>{children}</Suspense> : <MapFallback />}
    </div>
  );
}

export function PinMap(props: ComponentProps<typeof PinMapLazy>) {
  return (
    <WhenNearViewport>
      <PinMapLazy {...props} />
    </WhenNearViewport>
  );
}

export function PropertiesMap(props: ComponentProps<typeof PropertiesMapLazy>) {
  return (
    <WhenNearViewport>
      <PropertiesMapLazy {...props} />
    </WhenNearViewport>
  );
}

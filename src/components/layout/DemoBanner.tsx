import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const KEY = 'madzo:demo-banner-dismissed';

export function DemoBanner() {
  // Starts visible to match the pre-rendered HTML; index.html hides it before first paint if it was dismissed.
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === '1') setVisible(false);
    } catch {
      /* storage unavailable: keep showing it */
    }
  }, []);
  if (!visible) return null;
  return (
    <div data-demo-banner="" role="region" aria-label="Preview notice" className="bg-sand-200 text-ocean-900">
      <div className="container-x flex items-center justify-between gap-4 py-2 text-xs sm:text-sm">
        <p>
          <span className="font-semibold">Preview site</span> — listings, prices and testimonials shown are demonstration content.
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem(KEY, '1');
            setVisible(false);
          }}
          className="-mr-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-sand-300"
          aria-label="Dismiss preview notice"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

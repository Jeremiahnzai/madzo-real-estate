import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="divide-y divide-sand-300 border-y border-sand-300">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <h3 className="font-sans text-base">
              <button
                type="button"
                id={`${base}-h-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-p-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-semibold text-ocean-900"
              >
                {item.q}
                <Plus
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={cn('shrink-0 text-bronze-700 transition-transform duration-300', isOpen && 'rotate-45')}
                />
              </button>
            </h3>
            <div id={`${base}-p-${i}`} role="region" aria-labelledby={`${base}-h-${i}`} hidden={!isOpen} className="pb-6 pr-10 text-ink-muted">
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}

import type { PropertyStatus } from '@/types';
import { statusLabel } from '@/lib/format';
import { cn } from '@/lib/cn';

const tone: Record<PropertyStatus, string> = {
  available: 'bg-status-available',
  'under-offer': 'bg-status-offer',
  sold: 'bg-status-sold',
  let: 'bg-status-let',
};

export function StatusBadge({ status, className }: { status: PropertyStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wide2 text-white',
        tone[status],
        className,
      )}
    >
      {statusLabel[status]}
    </span>
  );
}

export function DemoTag({ className, label = 'Demo listing' }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border border-ocean-900/15 bg-ivory/95 px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide2 text-ocean-700',
        className,
      )}
    >
      {label}
    </span>
  );
}

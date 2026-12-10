import { cn } from '@/lib/cn';

type Props = { tone?: 'light' | 'dark'; className?: string; compact?: boolean };

/** Abstract mark: a sun on the horizon above two swells. */
export function LogoMark({ tone = 'dark', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const fg = tone === 'light' ? 'stroke-ivory' : 'stroke-ocean-900';
  const accent = tone === 'light' ? 'stroke-bronze-500' : 'stroke-bronze-700';
  return (
    <svg viewBox="0 0 48 32" aria-hidden="true" className={cn('h-8 w-12 fill-none', className)}>
      <path d="M10 18a14 14 0 0 1 28 0" className={accent} strokeWidth="1.6" />
      <line x1="0" y1="18" x2="48" y2="18" className={fg} strokeWidth="1.3" />
      <path d="M2 26c4-3 8-3 11 0s8 3 11 0 8-3 11 0 8 3 11 0" className={fg} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ tone = 'dark', className, compact }: Props) {
  const text = tone === 'light' ? 'text-ivory' : 'text-ocean-900';
  const sub = tone === 'light' ? 'text-bronze-300' : 'text-bronze-700';
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <LogoMark tone={tone} />
      <span className="flex flex-col leading-none">
        <span className={cn('font-display text-[1.6rem] font-medium tracking-[0.28em]', text)}>MADZO</span>
        {!compact && (
          <span className={cn('mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.42em]', sub)}>Real Estate</span>
        )}
      </span>
    </span>
  );
}

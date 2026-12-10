import { LogoMark } from './Logo';

export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[100svh] flex-col items-center justify-center gap-3 bg-ivory pt-[var(--header-h,112px)] text-ocean-700">
      <LogoMark className="h-10 w-14 animate-pulse" />
      <span className="text-xs font-semibold uppercase tracking-widest">{label}…</span>
    </div>
  );
}

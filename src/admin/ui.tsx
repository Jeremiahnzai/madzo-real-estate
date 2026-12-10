import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function AdminPage({ title, actions, children, intro }: { title: string; intro?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-sand-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[2.2rem] leading-tight">{title}</h1>
          {intro && <p className="mt-1 text-sm text-ink-muted">{intro}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded border border-sand-200 bg-white p-5 md:p-6', className)}>
      {title && <h2 className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-ocean-900">{title}</h2>}
      {children}
    </section>
  );
}

export function Stat({ label, value, tone = 'default' }: { label: string; value: number | string; tone?: 'default' | 'accent' }) {
  return (
    <div className={cn('rounded border p-5', tone === 'accent' ? 'border-ocean-900 bg-ocean-900 text-ivory' : 'border-sand-200 bg-white')}>
      <p className={cn('text-xs font-semibold uppercase tracking-widest', tone === 'accent' ? 'text-bronze-300' : 'text-ink-muted')}>{label}</p>
      <p className={cn('mt-2 font-display text-4xl font-semibold leading-none', tone === 'accent' ? 'text-ivory' : 'text-ocean-900')}>{value}</p>
    </div>
  );
}

/** Two-step destructive button: first click asks, second confirms. */
export function ConfirmButton({ onConfirm, children, label, className }: { onConfirm: () => void; children: ReactNode; label: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="inline-flex items-center gap-1">
      <button type="button" onClick={() => (setArmed(false), onConfirm())} className="rounded bg-danger px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">
        Confirm
      </button>
      <button type="button" onClick={() => setArmed(false)} className="rounded px-2 py-1.5 text-xs font-semibold text-ink-muted hover:bg-sand-100">
        Cancel
      </button>
    </span>
  ) : (
    <button type="button" onClick={() => setArmed(true)} aria-label={label} title={label} className={className}>
      {children}
    </button>
  );
}

export const adminInput = 'field-input min-h-[40px] py-2 text-sm';
export const adminLabel = 'mb-1 block text-xs font-semibold uppercase tracking-wide2 text-ink-muted';

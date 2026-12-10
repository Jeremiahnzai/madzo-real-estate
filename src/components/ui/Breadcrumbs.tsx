import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items, tone = 'dark' }: { items: Crumb[]; tone?: 'dark' | 'light' }) {
  const base = tone === 'light' ? 'text-ivory/80' : 'text-ink-muted';
  const strong = tone === 'light' ? 'text-ivory' : 'text-ocean-900';
  const hover = tone === 'light' ? 'hover:text-ivory' : 'hover:text-ocean-900';
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-1.5 text-sm ${base}`}>
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />}
            {c.to ? (
              <Link to={c.to} className={`${hover} underline-offset-4 hover:underline`}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={strong}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import type { Property, PropertyStatus } from '@/types';
import { useAsync } from '@/hooks/useAsync';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { deleteProperty, getProperties, updateProperty } from '@/services/api';
import { formatPrice, statusLabel } from '@/lib/format';
import { sizedUrl } from '@/lib/images';
import { cn } from '@/lib/cn';
import { AdminPage, ConfirmButton, adminInput } from './ui';

const STATUSES = Object.keys(statusLabel) as PropertyStatus[];

function PriceCell({ p }: { p: Property }) {
  const [value, setValue] = useState(String(p.price));
  const [saved, setSaved] = useState(false);
  useEffect(() => setValue(String(p.price)), [p.price]);
  const commit = async () => {
    const n = Number(value.replace(/[,\s]/g, ''));
    if (!Number.isFinite(n) || n <= 0) return setValue(String(p.price));
    if (n === p.price) return;
    await updateProperty(p.id, { price: n });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };
  return (
    <div>
      <label className="sr-only" htmlFor={`price-${p.id}`}>
        Price for {p.title} (KES)
      </label>
      <input
        id={`price-${p.id}`}
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
        className={cn(adminInput, 'w-36 tabular-nums', saved && 'border-status-available')}
      />
      <p className="mt-1 text-xs text-ink-muted">{saved ? 'Saved' : formatPrice(p)}</p>
    </div>
  );
}

export default function AdminProperties() {
  const { data, reload } = useAsync(() => getProperties({ sort: 'newest' }), []);
  const { locations, typeLabel } = useTaxonomy();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [location, setLocation] = useState('');
  const [purpose, setPurpose] = useState('');

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data ?? []).filter(
      (p) =>
        (!term || `${p.title} ${p.id} ${p.area}`.toLowerCase().includes(term)) &&
        (!status || p.status === status) &&
        (!location || p.location === location) &&
        (!purpose || p.purpose === purpose),
    );
  }, [data, q, status, location, purpose]);

  return (
    <AdminPage
      title="Properties"
      intro={`${data?.length ?? 0} listings. Edits appear on the public site immediately.`}
      actions={
        <Link to="/admin/properties/new" className="btn btn-primary btn-sm">
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> New property
        </Link>
      }
    >
      <div className="grid gap-3 rounded border border-sand-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input type="search" placeholder="Search title, ref or area…" aria-label="Search properties" value={q} onChange={(e) => setQ(e.target.value)} className={adminInput} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={adminInput}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel[s]}
            </option>
          ))}
        </select>
        <select aria-label="Filter by location" value={location} onChange={(e) => setLocation(e.target.value)} className={adminInput}>
          <option value="">All locations</option>
          {locations.map((l) => (
            <option key={l.slug} value={l.name}>
              {l.name}
            </option>
          ))}
        </select>
        <select aria-label="Filter by purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} className={adminInput}>
          <option value="">Buy & rent</option>
          <option value="buy">For sale</option>
          <option value="rent">To rent</option>
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded border border-sand-200 bg-white">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-sand-200 bg-sand-100 text-xs uppercase tracking-wide2 text-ink-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Property
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Price (KES)
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Featured
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {rows.map((p) => (
              <tr key={p.id} className="align-top">
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <img src={sizedUrl(p.images[0] ?? '', 120, 90)} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-sm bg-sand-200 object-cover" />
                    <div className="min-w-0">
                      <Link to={`/admin/properties/${p.id}`} className="font-semibold text-ocean-900 hover:underline">
                        {p.title}
                      </Link>
                      <p className="text-xs text-ink-muted">
                        {p.id} · {p.location} · {typeLabel(p.type)} · {p.purpose === 'rent' ? 'To rent' : 'For sale'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <label className="sr-only" htmlFor={`status-${p.id}`}>
                    Status for {p.title}
                  </label>
                  <select
                    id={`status-${p.id}`}
                    value={p.status}
                    onChange={(e) => updateProperty(p.id, { status: e.target.value as PropertyStatus })}
                    className={cn(adminInput, 'w-40')}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <PriceCell p={p} />
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    aria-pressed={p.featured}
                    aria-label={p.featured ? `Remove ${p.title} from featured` : `Feature ${p.title} on the homepage`}
                    onClick={() => updateProperty(p.id, { featured: !p.featured })}
                    className={cn('inline-flex h-9 w-9 items-center justify-center rounded hover:bg-sand-100', p.featured ? 'text-bronze-700' : 'text-ink-soft')}
                  >
                    <Star size={18} strokeWidth={1.5} fill={p.featured ? 'currentColor' : 'none'} />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link to={`/properties/${p.slug}`} target="_blank" className="inline-flex h-9 w-9 items-center justify-center rounded text-ocean-700 hover:bg-sand-100" aria-label={`View ${p.title} on the site`} title="View on site">
                      <ExternalLink size={16} strokeWidth={1.5} />
                    </Link>
                    <Link to={`/admin/properties/${p.id}`} className="inline-flex h-9 w-9 items-center justify-center rounded text-ocean-700 hover:bg-sand-100" aria-label={`Edit ${p.title}`} title="Edit">
                      <Pencil size={16} strokeWidth={1.5} />
                    </Link>
                    <ConfirmButton
                      label={`Delete ${p.title}`}
                      onConfirm={async () => {
                        await deleteProperty(p.id);
                        reload();
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded text-danger hover:bg-danger/10"
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  No properties match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminPage>
  );
}

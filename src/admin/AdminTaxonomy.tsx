import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { LocationInfo, PropertyTypeInfo } from '@/types';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { useAsync } from '@/hooks/useAsync';
import { getProperties, saveLocations, savePropertyTypes } from '@/services/api';
import { AdminPage, Panel, adminInput, adminLabel } from './ui';

export default function AdminTaxonomy() {
  const { locations, types } = useTaxonomy();
  const { data: properties } = useAsync(() => getProperties(), []);
  const [locs, setLocs] = useState<LocationInfo[]>([]);
  const [cats, setCats] = useState<PropertyTypeInfo[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => setLocs(locations), [locations]);
  useEffect(() => setCats(types), [types]);

  const inUseLoc = (name: string) => properties?.filter((p) => p.location === name).length ?? 0;
  const inUseType = (value: string) => properties?.filter((p) => p.type === value).length ?? 0;
  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg(null), 2500);
  };

  const updateLoc = (i: number, patch: Partial<LocationInfo>) => setLocs((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const updateCat = (i: number, patch: Partial<PropertyTypeInfo>) => setCats((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <AdminPage title="Locations & categories" intro="These lists drive the search filters, homepage locations section and property forms.">
      {msg && (
        <p role="status" className="mb-4 rounded-sm bg-status-available/10 px-4 py-2 text-sm font-semibold text-status-available">
          {msg}
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Locations">
          <ul className="space-y-4">
            {locs.map((l, i) => (
              <li key={i} className="rounded border border-sand-200 p-4">
                <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <div>
                    <label htmlFor={`loc-name-${i}`} className={adminLabel}>
                      Name
                    </label>
                    <input id={`loc-name-${i}`} value={l.name} onChange={(e) => updateLoc(i, { name: e.target.value })} className={adminInput} />
                  </div>
                  <div>
                    <label htmlFor={`loc-img-${i}`} className={adminLabel}>
                      Image URL
                    </label>
                    <input id={`loc-img-${i}`} value={l.image} onChange={(e) => updateLoc(i, { image: e.target.value })} className={adminInput} />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={inUseLoc(l.name) > 0}
                      title={inUseLoc(l.name) > 0 ? `Used by ${inUseLoc(l.name)} listing(s)` : 'Remove location'}
                      onClick={() => setLocs((x) => x.filter((_, j) => j !== i))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Remove ${l.name || 'location'}`}
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                  <div className="md:col-span-3">
                    <label htmlFor={`loc-desc-${i}`} className={adminLabel}>
                      Description
                    </label>
                    <textarea id={`loc-desc-${i}`} rows={2} value={l.description} onChange={(e) => updateLoc(i, { description: e.target.value })} className={adminInput} />
                  </div>
                  <div className="md:col-span-3">
                    <label htmlFor={`loc-suits-${i}`} className={adminLabel}>
                      Suits
                    </label>
                    <input id={`loc-suits-${i}`} value={l.suits} onChange={(e) => updateLoc(i, { suits: e.target.value })} className={adminInput} />
                  </div>
                </div>
                <p className="mt-2 text-xs text-ink-muted">{inUseLoc(l.name)} listing(s) · URL value: {l.slug || '(generated on save)'}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setLocs((l) => [...l, { name: '', slug: '', image: '', description: '', suits: '' }])} className="btn btn-outline btn-sm">
              <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add location
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveLocations(locs.filter((l) => l.name.trim()).map((l) => ({ ...l, name: l.name.trim(), slug: l.slug || l.name })));
                flash('Locations saved.');
              }}
              className="btn btn-primary btn-sm"
            >
              Save locations
            </button>
          </div>
          <p className="mt-3 text-xs text-ink-muted">Locations used by listings cannot be removed. Renaming a location does not update existing listings.</p>
        </Panel>

        <Panel title="Property categories">
          <ul className="space-y-3">
            {cats.map((c, i) => (
              <li key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <label htmlFor={`cat-${i}`} className={adminLabel}>
                    Label {c.value && <span className="normal-case tracking-normal">({c.value} · {inUseType(c.value)} listing(s))</span>}
                  </label>
                  <input id={`cat-${i}`} value={c.label} onChange={(e) => updateCat(i, { label: e.target.value })} className={adminInput} />
                </div>
                <button
                  type="button"
                  disabled={inUseType(c.value) > 0}
                  onClick={() => setCats((x) => x.filter((_, j) => j !== i))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={`Remove ${c.label || 'category'}`}
                  title={inUseType(c.value) > 0 ? 'In use by listings' : 'Remove category'}
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setCats((l) => [...l, { value: '', label: '' }])} className="btn btn-outline btn-sm">
              <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add category
            </button>
            <button
              type="button"
              onClick={async () => {
                await savePropertyTypes(cats.filter((c) => c.label.trim()).map((c) => ({ label: c.label.trim(), value: c.value || c.label })));
                flash('Categories saved.');
              }}
              className="btn btn-primary btn-sm"
            >
              Save categories
            </button>
          </div>
        </Panel>
      </div>
    </AdminPage>
  );
}

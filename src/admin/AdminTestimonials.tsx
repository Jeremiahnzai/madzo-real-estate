import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Testimonial } from '@/types';
import { useAsync } from '@/hooks/useAsync';
import { deleteTestimonial, getTestimonials, saveTestimonial } from '@/services/api';
import { cn } from '@/lib/cn';
import { AdminPage, ConfirmButton, Panel, adminInput, adminLabel } from './ui';

const empty: Omit<Testimonial, 'id'> & { id?: string } = { name: '', context: '', quote: '', verified: false };

export default function AdminTestimonials() {
  const { data } = useAsync(getTestimonials, []);
  const [draft, setDraft] = useState<typeof empty | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (draft.name.trim().length < 2 || draft.quote.trim().length < 10) {
      setError('Add a name (first name and initial) and a quote of at least 10 characters.');
      return;
    }
    await saveTestimonial({ ...draft, name: draft.name.trim(), quote: draft.quote.trim(), context: draft.context.trim() });
    setDraft(null);
    setError(null);
  };

  return (
    <AdminPage
      title="Testimonials"
      intro="Unverified testimonials show a “Sample testimonial” label on the site. Only mark one verified once the client has agreed to its use."
      actions={
        <button type="button" onClick={() => setDraft({ ...empty })} className="btn btn-primary btn-sm">
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> New testimonial
        </button>
      }
    >
      {draft && (
        <Panel title={draft.id ? 'Edit testimonial' : 'New testimonial'} className="mb-6">
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2" noValidate>
            <div>
              <label htmlFor="t-name" className={adminLabel}>
                Name (first name and initial)
              </label>
              <input id="t-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={adminInput} placeholder="e.g. Amina K." />
            </div>
            <div>
              <label htmlFor="t-context" className={adminLabel}>
                Context
              </label>
              <input id="t-context" value={draft.context} onChange={(e) => setDraft({ ...draft, context: e.target.value })} className={adminInput} placeholder="e.g. Bought a plot in Vipingo" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="t-quote" className={adminLabel}>
                Quote
              </label>
              <textarea id="t-quote" rows={3} value={draft.quote} onChange={(e) => setDraft({ ...draft, quote: e.target.value })} className={adminInput} />
            </div>
            <label className="flex items-center gap-3 text-sm md:col-span-2">
              <input type="checkbox" checked={draft.verified} onChange={(e) => setDraft({ ...draft, verified: e.target.checked })} className="h-4 w-4 accent-ocean-900" />
              Verified client testimonial (consent obtained)
            </label>
            {error && (
              <p role="alert" className="field-error md:col-span-2">
                {error}
              </p>
            )}
            <div className="flex gap-2 md:col-span-2">
              <button type="submit" className="btn btn-primary btn-sm">
                Save
              </button>
              <button type="button" onClick={() => (setDraft(null), setError(null))} className="btn btn-outline btn-sm">
                Cancel
              </button>
            </div>
          </form>
        </Panel>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {data?.map((t) => (
          <li key={t.id} className="rounded border border-sand-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <span className={cn('rounded-sm px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide2', t.verified ? 'bg-status-available text-white' : 'bg-sand-100 text-ocean-700')}>
                {t.verified ? 'Verified' : 'Sample'}
              </span>
              <div className="flex gap-1">
                <button type="button" onClick={() => setDraft({ ...t })} className="inline-flex h-8 w-8 items-center justify-center rounded text-ocean-700 hover:bg-sand-100" aria-label={`Edit testimonial from ${t.name}`}>
                  <Pencil size={15} strokeWidth={1.5} />
                </button>
                <ConfirmButton label={`Delete testimonial from ${t.name}`} onConfirm={() => deleteTestimonial(t.id)} className="inline-flex h-8 w-8 items-center justify-center rounded text-danger hover:bg-danger/10">
                  <Trash2 size={15} strokeWidth={1.5} />
                </ConfirmButton>
              </div>
            </div>
            <p className="mt-3 font-display text-lg leading-snug text-ocean-900">“{t.quote}”</p>
            <p className="mt-3 text-sm">
              <span className="font-semibold">{t.name}</span> <span className="text-ink-muted">· {t.context}</span>
            </p>
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}

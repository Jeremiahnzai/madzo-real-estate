import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Trash2 } from 'lucide-react';
import type { Enquiry, EnquiryKind, EnquiryStatus } from '@/types';
import { useAsync } from '@/hooks/useAsync';
import { deleteEnquiry, getEnquiries, getPropertyOptions, updateEnquiryStatus } from '@/services/api';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { AdminPage, ConfirmButton, adminInput } from './ui';

export const kindLabel: Record<EnquiryKind, string> = {
  property: 'Property enquiry',
  contact: 'General contact',
  management: 'Management request',
  listing: 'Listing / appraisal request',
};

const statusTone: Record<EnquiryStatus, string> = {
  new: 'bg-ocean-900 text-ivory',
  contacted: 'bg-status-offer text-white',
  closed: 'bg-sand-200 text-ink-muted',
};

export function EnquiryStatusPill({ status }: { status: EnquiryStatus }) {
  return <span className={cn('rounded-sm px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide2', statusTone[status])}>{status}</span>;
}

function EnquiryDetail({ e }: { e: Enquiry }) {
  // wa.me needs digits only with the country code: 0712… → 254712…, +44… → 44…
  const waNumber = e.phone.replace(/^\+/, '').replace(/^0/, '254');
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-wide2 text-ink-muted">
          {kindLabel[e.kind]} · {e.id}
        </p>
        <h2 className="mt-1 text-2xl">{e.name}</h2>
        <p className="text-sm text-ink-muted">{formatDateTime(e.createdAt)}</p>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your MADZO enquiry ${e.id}`)}`} className="btn btn-outline btn-sm">
          <Mail size={15} strokeWidth={1.5} aria-hidden="true" /> {e.email}
        </a>
        <a href={`tel:${e.phone}`} className="btn btn-outline btn-sm">
          <Phone size={15} strokeWidth={1.5} aria-hidden="true" /> {e.phone}
        </a>
        <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello ${e.name.split(' ')[0]}, this is MADZO Real Estate following up on your enquiry ${e.id}.`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
          WhatsApp
        </a>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {e.service && (
          <div>
            <dt className="text-xs uppercase tracking-wide2 text-ink-muted">Service</dt>
            <dd className="font-semibold text-ocean-900">{e.service}</dd>
          </div>
        )}
        {e.propertyId && (
          <div>
            <dt className="text-xs uppercase tracking-wide2 text-ink-muted">Property</dt>
            <dd className="font-semibold text-ocean-900">
              <Link to={`/admin/properties/${e.propertyId}`} className="hover:underline">
                {e.propertyTitle} ({e.propertyId})
              </Link>
            </dd>
          </div>
        )}
        {e.details &&
          Object.entries(e.details).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide2 text-ink-muted">{k}</dt>
              <dd className="font-semibold text-ocean-900">{v}</dd>
            </div>
          ))}
      </dl>
      {e.message && (
        <div>
          <p className="text-xs uppercase tracking-wide2 text-ink-muted">Message</p>
          <p className="mt-1 whitespace-pre-line rounded-sm bg-sand-100 p-4 text-sm">{e.message}</p>
        </div>
      )}
    </div>
  );
}

export default function AdminEnquiries() {
  const { data } = useAsync(getEnquiries, []);
  const { data: props } = useAsync(getPropertyOptions, []);
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const rows = useMemo(
    () => (data ?? []).filter((e) => (!kind || e.kind === kind) && (!status || e.status === status) && (!propertyId || e.propertyId === propertyId)),
    [data, kind, status, propertyId],
  );
  const current = rows.find((e) => e.id === selected) ?? rows[0];

  return (
    <AdminPage title="Enquiries" intro="Every form on the public site saves here: property enquiries, contact messages, management and listing requests.">
      <div className="grid gap-3 rounded border border-sand-200 bg-white p-4 sm:grid-cols-3">
        <select aria-label="Filter by type" value={kind} onChange={(e) => setKind(e.target.value)} className={adminInput}>
          <option value="">All types</option>
          {Object.entries(kindLabel).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={adminInput}>
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <select aria-label="Filter by property" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={adminInput}>
          <option value="">All properties</option>
          {props?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.id})
            </option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 rounded border border-dashed border-sand-300 bg-white p-10 text-center text-ink-muted">
          No enquiries {data?.length ? 'match these filters' : 'yet'}. Submit any form on the public site to see it here.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ul className="divide-y divide-sand-200 overflow-hidden rounded border border-sand-200 bg-white" aria-label="Enquiry list">
            {rows.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setSelected(e.id)}
                  aria-current={current?.id === e.id ? 'true' : undefined}
                  className={cn('flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-sand-100', current?.id === e.id && 'bg-sand-100')}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-ocean-900">{e.name}</span>
                    <span className="block truncate text-xs text-ink-muted">
                      {kindLabel[e.kind]}
                      {e.propertyId ? ` · ${e.propertyId}` : ''}
                    </span>
                    <span className="block text-xs text-ink-muted">{formatDateTime(e.createdAt)}</span>
                  </span>
                  <EnquiryStatusPill status={e.status} />
                </button>
              </li>
            ))}
          </ul>
          {current && (
            <div className="rounded border border-sand-200 bg-white p-6">
              <EnquiryDetail e={current} />
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand-200 pt-5">
                <div className="flex items-center gap-2">
                  <label htmlFor="enq-status" className="text-xs font-semibold uppercase tracking-wide2 text-ink-muted">
                    Status
                  </label>
                  <select id="enq-status" value={current.status} onChange={(ev) => updateEnquiryStatus(current.id, ev.target.value as EnquiryStatus)} className={cn(adminInput, 'w-40')}>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <ConfirmButton label="Delete enquiry" onConfirm={() => deleteEnquiry(current.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-danger hover:underline">
                  <Trash2 size={15} strokeWidth={1.5} aria-hidden="true" /> Delete
                </ConfirmButton>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminPage>
  );
}

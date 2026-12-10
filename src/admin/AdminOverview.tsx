import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { getDashboardStats, getEnquiries } from '@/services/api';
import { formatDateTime } from '@/lib/format';
import { AdminPage, Panel, Stat } from './ui';
import { EnquiryStatusPill, kindLabel } from './AdminEnquiries';

export default function AdminOverview() {
  const { data: stats } = useAsync(getDashboardStats, []);
  const { data: enquiries } = useAsync(getEnquiries, []);

  return (
    <AdminPage title="Overview" intro="Everything here is stored in this browser (localStorage) until a real backend is connected.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="New enquiries" value={stats?.enquiries.new ?? '–'} tone="accent" />
        <Stat label="Management requests" value={stats?.enquiries.management ?? '–'} />
        <Stat label="Listing requests" value={stats?.enquiries.listings ?? '–'} />
        <Stat label="Total listings" value={stats?.properties.total ?? '–'} />
      </div>

      <h2 className="mt-12 font-sans text-sm font-semibold uppercase tracking-widest text-ocean-900">Listings by status</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Available" value={stats?.properties.available ?? '–'} />
        <Stat label="Under offer" value={stats?.properties.underOffer ?? '–'} />
        <Stat label="Sold" value={stats?.properties.sold ?? '–'} />
        <Stat label="Let" value={stats?.properties.let ?? '–'} />
        <Stat label="Featured" value={stats?.properties.featured ?? '–'} />
      </div>

      <Panel title="Latest enquiries" className="mt-12">
        {!enquiries?.length ? (
          <p className="text-sm text-ink-muted">No enquiries yet. Submit a form on the public site and it will appear here.</p>
        ) : (
          <ul className="divide-y divide-sand-200">
            {enquiries.slice(0, 6).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-ocean-900">
                    {e.name} <span className="font-normal text-ink-muted">· {kindLabel[e.kind]}</span>
                  </p>
                  <p className="truncate text-ink-muted">{e.propertyTitle ? `${e.propertyTitle} (${e.propertyId})` : e.service ?? e.message}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-ink-muted">{formatDateTime(e.createdAt)}</span>
                  <EnquiryStatusPill status={e.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link to="/admin/enquiries" className="link-underline mt-5 text-sm">
          All enquiries <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </Panel>
    </AdminPage>
  );
}

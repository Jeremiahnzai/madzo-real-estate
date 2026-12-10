import { useCallback, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Building2, ExternalLink, Inbox, LayoutDashboard, LogOut, MapPinned, MessageSquareQuote, RotateCcw, TriangleAlert } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { adminLogout, isAdminAuthenticated, resetDemoData } from '@/services/api';
import { cn } from '@/lib/cn';
import AdminLogin from './AdminLogin';
import AdminOverview from './AdminOverview';
import AdminProperties from './AdminProperties';
import AdminPropertyEditor from './AdminPropertyEditor';
import AdminEnquiries from './AdminEnquiries';
import AdminTestimonials from './AdminTestimonials';
import AdminTaxonomy from './AdminTaxonomy';
import { ConfirmButton } from './ui';

const nav = [
  { to: '/admin', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/admin/properties', label: 'Properties', Icon: Building2 },
  { to: '/admin/enquiries', label: 'Enquiries', Icon: Inbox },
  { to: '/admin/testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
  { to: '/admin/taxonomy', label: 'Locations & categories', Icon: MapPinned },
];

function DemoAuthBanner() {
  return (
    <div role="note" className="flex items-center justify-center gap-2 bg-status-offer px-4 py-2 text-center text-xs font-semibold text-white">
      <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" />
      Demo authentication — replace with real auth before going live.
    </div>
  );
}

export default function AdminApp() {
  const [authed, setAuthed] = useState(isAdminAuthenticated);
  const [resetDone, setResetDone] = useState(false);
  const navigate = useNavigate();
  const onLogout = useCallback(() => {
    adminLogout();
    setAuthed(false);
    navigate('/admin');
  }, [navigate]);

  return (
    <div className="min-h-screen bg-sand-100">
      <Helmet>
        <title>Admin | MADZO Real Estate</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <DemoAuthBanner />
      {!authed ? (
        <AdminLogin onSuccess={() => setAuthed(true)} />
      ) : (
        <div className="lg:grid lg:min-h-[calc(100vh-32px)] lg:grid-cols-[260px_1fr]">
          <aside className="on-dark bg-ocean-900 text-ivory lg:sticky lg:top-0 lg:h-[calc(100vh-32px)]">
            <div className="flex items-center justify-between px-5 py-5 lg:block">
              <Link to="/admin" aria-label="Admin overview">
                <Logo tone="light" />
              </Link>
              <p className="text-xs font-semibold uppercase tracking-widest text-bronze-300 lg:mt-2">Admin</p>
            </div>
            <nav aria-label="Admin" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
              {nav.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex shrink-0 items-center gap-3 rounded px-3 py-2.5 text-sm font-semibold transition-colors',
                      isActive ? 'bg-white/10 text-ivory' : 'text-ivory/70 hover:bg-white/5 hover:text-ivory',
                    )
                  }
                >
                  <Icon size={17} strokeWidth={1.5} aria-hidden="true" /> {label}
                </NavLink>
              ))}
            </nav>
            <div className="flex flex-wrap gap-2 border-t border-white/10 px-5 py-4 text-sm lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex-col">
              <Link to="/" target="_blank" className="inline-flex items-center gap-2 text-ivory/75 hover:text-ivory">
                <ExternalLink size={15} strokeWidth={1.5} aria-hidden="true" /> View public site
              </Link>
              <ConfirmButton
                label="Reset demo data"
                onConfirm={async () => {
                  await resetDemoData();
                  setResetDone(true);
                  window.setTimeout(() => setResetDone(false), 3000);
                }}
                className="inline-flex items-center gap-2 text-ivory/75 hover:text-ivory"
              >
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" /> Reset demo data
              </ConfirmButton>
              <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 text-ivory/75 hover:text-ivory">
                <LogOut size={15} strokeWidth={1.5} aria-hidden="true" /> Log out
              </button>
              {resetDone && (
                <p role="status" className="text-xs text-bronze-300">
                  Demo data restored.
                </p>
              )}
            </div>
          </aside>
          <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
            <Routes>
              <Route index element={<AdminOverview />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route path="properties/new" element={<AdminPropertyEditor />} />
              <Route path="properties/:id" element={<AdminPropertyEditor />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="testimonials" element={<AdminTestimonials />} />
              <Route path="taxonomy" element={<AdminTaxonomy />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </main>
        </div>
      )}
    </div>
  );
}

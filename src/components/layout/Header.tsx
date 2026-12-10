import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { DemoBanner } from './DemoBanner';
import { useScrolled } from '@/hooks/useScrolled';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { cn } from '@/lib/cn';
import { site } from '@/config/site';
import { telLink } from '@/lib/links';

const primary = [
  { to: '/sell', label: 'Sell' },
  { to: '/property-management', label: 'Property Management' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const propertyLinks = [
  { to: '/properties?purpose=buy', label: 'Buy', purpose: 'buy', note: 'Land, villas and homes for sale' },
  { to: '/properties?purpose=rent', label: 'Rent', purpose: 'rent', note: 'Homes and villas to let' },
  { to: '/properties', label: 'All properties', purpose: '', note: 'Browse every listing' },
];

export function Header({ transparent }: { transparent: boolean }) {
  const scrolled = useScrolled(80);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const solid = !transparent || scrolled || menuOpen;
  const onProperties = location.pathname.startsWith('/properties');
  const currentPurpose = new URLSearchParams(location.search).get('purpose') ?? '';

  // Close menus on navigation.
  useEffect(() => {
    setMenuOpen(false);
    setDropOpen(false);
  }, [location.pathname, location.search]);

  // Publish the header height so pages without a hero can offset their content.
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close the dropdown on outside click / Escape.
  useEffect(() => {
    if (!dropOpen) return;
    const onDown = (e: MouseEvent) => !dropRef.current?.contains(e.target as Node) && setDropOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDropOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useFocusTrap(overlayRef, menuOpen, closeMenu);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative py-2 text-[0.8rem] font-semibold uppercase tracking-wide2 text-ivory/85 transition-colors hover:text-ivory',
      'after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-bronze-500 after:transition-all after:duration-300',
      isActive ? 'text-ivory after:w-full' : 'after:w-0 hover:after:w-full',
    );

  return (
    <header ref={headerRef} className="on-dark fixed inset-x-0 top-0 z-50">
      <DemoBanner />
      <div
        className={cn(
          'transition-[background-color,box-shadow] duration-300 ease-out',
          solid ? 'bg-ocean-900 shadow-nav' : 'bg-gradient-to-b from-ocean-900/60 to-transparent',
        )}
      >
        <div className="container-x flex h-[76px] items-center justify-between gap-6">
          <Link to="/" className="shrink-0">
            <Logo tone="light" />
            <span className="sr-only"> — home</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 xl:flex">
            <div ref={dropRef} className="relative" onMouseEnter={() => setDropOpen(true)} onMouseLeave={() => setDropOpen(false)}>
              <button
                type="button"
                aria-expanded={dropOpen}
                aria-haspopup="true"
                aria-controls="nav-properties"
                onClick={() => setDropOpen((v) => !v)}
                className={cn(linkClass({ isActive: onProperties }), 'inline-flex items-center gap-1.5')}
              >
                Properties <ChevronDown size={14} strokeWidth={1.5} className={cn('transition-transform', dropOpen && 'rotate-180')} />
              </button>
              <div
                id="nav-properties"
                hidden={!dropOpen}
                className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4"
              >
                <ul className="animate-fade-in rounded bg-ivory p-2 shadow-lift">
                  {propertyLinks.map((l) => {
                    const active = onProperties && currentPurpose === l.purpose;
                    return (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          aria-current={active ? 'page' : undefined}
                          className={cn('block rounded px-4 py-3 transition-colors hover:bg-sand-100', active && 'bg-sand-100')}
                        >
                          <span className="block text-sm font-semibold text-ocean-900">{l.label}</span>
                          <span className="block text-xs text-ink-muted">{l.note}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            {primary.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/contact" className="btn btn-sm btn-light hidden sm:inline-flex">
              Enquire Now
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded text-ivory hover:bg-white/10 xl:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu size={24} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          ref={overlayRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex animate-fade-in flex-col overflow-y-auto bg-ocean-900 text-ivory"
        >
          <div className="container-x flex h-[76px] shrink-0 items-center justify-between">
            <Link to="/" onClick={closeMenu}>
              <Logo tone="light" />
              <span className="sr-only"> — home</span>
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded hover:bg-white/10"
              aria-label="Close menu"
            >
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-x flex flex-1 flex-col pb-10 pt-6">
            <p className="eyebrow eyebrow-light">Properties</p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {propertyLinks.map((l) => {
                const active = onProperties && currentPurpose === l.purpose;
                return (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-[48px] items-center justify-center rounded border px-2 text-center text-sm font-semibold',
                        active ? 'border-bronze-500 bg-white/5 text-ivory' : 'border-white/20 text-ivory/85',
                      )}
                    >
                      {l.label === 'All properties' ? 'All' : l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {[{ to: '/', label: 'Home' }, ...primary].map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) =>
                      cn('flex items-center justify-between py-4 font-display text-2xl', isActive ? 'text-bronze-300' : 'text-ivory')
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-10">
              <Link to="/contact" className="btn btn-light w-full">
                Enquire Now
              </Link>
              <a href={telLink()} className="mt-4 flex items-center justify-center gap-2 text-sm text-ivory/80">
                <Phone size={16} strokeWidth={1.5} /> {site.contact.phoneDisplay}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

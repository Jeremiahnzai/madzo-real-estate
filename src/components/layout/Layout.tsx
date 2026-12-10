import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppFloat } from './WhatsAppFloat';

/** Pages whose first section is a dark hero, so the nav can sit transparently over it. */
const solidNavRoutes = [/^\/properties\/[^/]+/];

export function Layout() {
  const { pathname } = useLocation();
  const transparent = !solidNavRoutes.some((r) => r.test(pathname));
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-ivory focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-ocean-900 focus:shadow-lift"
      >
        Skip to content
      </a>
      <Header transparent={transparent} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}

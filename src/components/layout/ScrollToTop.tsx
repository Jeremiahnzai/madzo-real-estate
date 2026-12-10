import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll to the top on route change (pathname only — filter changes keep the scroll position), or to a #hash target. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const firstLoad = useRef(true);
  useEffect(() => {
    const initial = firstLoad.current;
    firstLoad.current = false;
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Wait a frame so the target page has rendered.
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
      return () => window.clearTimeout(t);
    }
    if (initial) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

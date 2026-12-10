import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

type Props = { children: ReactNode; as?: ElementType; delay?: number; className?: string };

let observer: IntersectionObserver | null = null;

/**
 * Fallback for fast scrolls and anchor jumps: IntersectionObserver never fires for
 * elements skipped over entirely, so reveal anything whose top is above the fold line.
 */
let ticking = false;
function revealPassed() {
  ticking = false;
  const line = window.innerHeight * 0.92;
  document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((el) => {
    if (el.getBoundingClientRect().top < line) {
      el.classList.add('is-visible');
      observer?.unobserve(el);
    }
  });
}
function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(revealPassed);
  }
}

function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  document.documentElement.classList.add('reveal-ready');
  window.addEventListener('scroll', onScroll, { passive: true });
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer?.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  return observer;
}

/** Fades and lifts content into view once. Never used on body copy alone; disabled under reduced motion via CSS. */
export function Reveal({ children, as: Tag = 'div', delay = 0, className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    const io = getObserver();
    if (!node || !io) return;
    io.observe(node);
    return () => io.unobserve(node);
  }, []);
  return (
    <Tag ref={ref} data-reveal="" className={className} style={delay ? { ['--reveal-delay' as string]: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}

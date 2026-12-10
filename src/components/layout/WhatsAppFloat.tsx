import { useLocation } from 'react-router-dom';
import { useScrolled } from '@/hooks/useScrolled';
import { whatsappLink } from '@/lib/links';
import { cn } from '@/lib/cn';

export function WhatsAppGlyph({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.09.8.83-3-.2-.31a8.2 8.2 0 1 1 6.94 3.84Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.85 2.03 4.75 4.75 0 0 0 1 2.53 10.9 10.9 0 0 0 4.17 3.68c1.55.67 2.16.73 2.94.61.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.17-.47-.29Z" />
    </svg>
  );
}

/** Floating WhatsApp button. On property pages (mobile), the sticky enquiry bar carries WhatsApp instead. */
export function WhatsAppFloat() {
  const { pathname } = useLocation();
  const onPropertyDetail = /^\/properties\/[^/]+/.test(pathname);
  // On small screens the homepage search card sits where the button floats; wait until it has scrolled away.
  const pastHeroSearch = useScrolled(640);
  const hideOnMobile = onPropertyDetail || (pathname === '/' && !pastHeroSearch);
  return (
    <a
      href={whatsappLink('Hello MADZO, I have an enquiry.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MADZO on WhatsApp (opens in a new tab)"
      className={cn(
        'fixed bottom-5 right-5 z-40 h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lift transition-transform hover:scale-105 hover:bg-whatsapp-dark',
        'mb-[env(safe-area-inset-bottom)]',
        hideOnMobile ? 'hidden lg:inline-flex' : 'inline-flex',
      )}
    >
      <WhatsAppGlyph size={28} />
    </a>
  );
}

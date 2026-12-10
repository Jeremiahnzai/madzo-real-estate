import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { sizedUrl } from '@/lib/images';
import { cn } from '@/lib/cn';

type Props = { images: string[]; title: string };

export function Gallery({ images, title }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const alt = (i: number) => `${title} — photo ${i + 1} of ${images.length}`;
  const thumbs = images.slice(1, 5);
  const extra = images.length - 5;

  if (!images.length) {
    return <SmartImage src="" alt={title} width={1600} height={900} wrapperClassName="aspect-[16/9] rounded" />;
  }

  return (
    <>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2">
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="group relative overflow-hidden rounded md:col-span-2 md:row-span-2 md:rounded-r-none"
          aria-label={`Open gallery: ${alt(0)}`}
        >
          <SmartImage
            src={images[0]}
            alt={alt(0)}
            width={1400}
            height={1050}
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            wrapperClassName="aspect-[4/3] h-full"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-sm bg-ocean-900/80 px-3 py-2 text-xs font-semibold uppercase tracking-wide2 text-ivory md:hidden">
            <Expand size={14} strokeWidth={1.5} aria-hidden="true" /> {images.length} photos
          </span>
        </button>
        {thumbs.map((src, j) => {
          const i = j + 1;
          const last = j === thumbs.length - 1;
          return (
            <button
              key={src + i}
              type="button"
              onClick={() => setOpen(i)}
              className={cn('group relative hidden overflow-hidden md:block', j === 1 && 'md:rounded-tr', j === 3 && 'md:rounded-br')}
              aria-label={`Open gallery: ${alt(i)}`}
            >
              <SmartImage
                src={src}
                alt={alt(i)}
                width={700}
                height={525}
                sizes="25vw"
                wrapperClassName="aspect-[4/3] h-full"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              {last && (
                <span className="absolute inset-0 flex items-center justify-center bg-ocean-900/45 text-sm font-semibold uppercase tracking-wide2 text-ivory opacity-100 transition-colors group-hover:bg-ocean-900/60">
                  <Expand size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
                  {extra > 0 ? `+${extra} more` : 'View all'}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {open !== null && <Lightbox images={images} title={title} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ images, title, start, onClose }: { images: string[]; title: string; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = images.length;
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);

  useFocusTrap(ref, true, onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [prev, next]);

  // Preload neighbours for instant navigation.
  useEffect(() => {
    for (const i of [index - 1, index + 1]) {
      const src = images[(i + n) % n];
      if (src) new Image().src = sizedUrl(src, 1920);
    }
  }, [index, images, n]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
      className="fixed inset-0 z-[80] flex animate-fade-in flex-col bg-ocean-900/[0.97] text-ivory"
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
        touch.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 md:px-8">
        <p className="text-sm text-ivory/80" aria-live="polite">
          <span className="font-semibold text-ivory">{index + 1}</span> / {n}
          <span className="sr-only"> — {title}</span>
        </p>
        <button type="button" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded hover:bg-white/10" aria-label="Close gallery">
          <X size={24} strokeWidth={1.5} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
        <img
          key={index}
          src={sizedUrl(images[index], 1920)}
          alt={`${title} — photo ${index + 1} of ${n}`}
          className="max-h-full max-w-full animate-fade-in select-none object-contain"
          draggable={false}
        />
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ocean-900/60 hover:bg-white/15 md:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft size={26} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ocean-900/60 hover:bg-white/15 md:right-6"
              aria-label="Next photo"
            >
              <ChevronRight size={26} strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
      <div className="no-scrollbar flex justify-start gap-2 overflow-x-auto px-4 py-4 md:justify-center">
        {images.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show photo ${i + 1}`}
            aria-current={i === index ? 'true' : undefined}
            className={cn('h-14 w-20 shrink-0 overflow-hidden rounded-sm border-2 transition-opacity', i === index ? 'border-bronze-500 opacity-100' : 'border-transparent opacity-50 hover:opacity-90')}
          >
            <img src={sizedUrl(src, 160, 112)} alt="" className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}

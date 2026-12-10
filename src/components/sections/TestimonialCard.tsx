import type { Testimonial } from '@/types';
import { BadgeCheck } from 'lucide-react';

export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded bg-white p-8 shadow-card">
      <p className="text-[0.68rem] font-semibold uppercase tracking-widest">
        {t.verified ? (
          <span className="inline-flex items-center gap-1.5 text-status-available">
            <BadgeCheck size={14} strokeWidth={1.5} aria-hidden="true" /> Verified client
          </span>
        ) : (
          <span className="rounded-sm bg-sand-100 px-2 py-1 text-ocean-700">Sample testimonial</span>
        )}
      </p>
      <span aria-hidden="true" className="mt-6 font-display text-5xl leading-none text-bronze-500">
        “
      </span>
      <blockquote className="-mt-2 flex-1 font-display text-[1.35rem] leading-snug text-ocean-900">{t.quote}</blockquote>
      <figcaption className="mt-8 border-t border-sand-200 pt-5 text-sm">
        <span className="font-semibold text-ocean-900">{t.name}</span>
        <span className="block text-ink-muted">{t.context}</span>
      </figcaption>
    </figure>
  );
}

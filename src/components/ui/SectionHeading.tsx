import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Reveal } from './Reveal';

type Props = {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'dark' | 'light';
  as?: 'h1' | 'h2';
  className?: string;
};

export function SectionHeading({ eyebrow, title, intro, align = 'left', tone = 'dark', as: H = 'h2', className }: Props) {
  return (
    <Reveal className={cn(align === 'center' && 'mx-auto text-center', 'max-w-3xl', className)}>
      {eyebrow && <p className={cn('eyebrow', tone === 'light' && 'eyebrow-light', align === 'center' && 'justify-center')}>{eyebrow}</p>}
      <H className={cn('mt-4 text-[2.25rem] leading-[1.08] md:text-3xl', tone === 'light' && 'text-ivory')}>{title}</H>
      {intro && <div className={cn('mt-5 text-lg', tone === 'light' ? 'text-ivory/85' : 'text-ink-muted')}>{intro}</div>}
    </Reveal>
  );
}

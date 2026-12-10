import type { ReactNode } from 'react';
import { SmartImage } from './SmartImage';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';
import { cn } from '@/lib/cn';

type Props = {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  image: string;
  imageAlt: string;
  crumbs?: Crumb[];
  size?: 'md' | 'lg';
  children?: ReactNode;
};

/** Dark image header used by inner pages. The fixed nav sits transparently over it. */
export function PageHero({ eyebrow, title, intro, image, imageAlt, crumbs, size = 'md', children }: Props) {
  return (
    <section className={cn('on-dark relative isolate flex items-end overflow-hidden bg-ocean-900', size === 'lg' ? 'min-h-[78vh]' : 'min-h-[58vh] md:min-h-[62vh]')}>
      <SmartImage src={image} alt={imageAlt} width={1920} height={1080} priority wrapperClassName="!absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ocean-900/90 via-ocean-900/55 to-ocean-900/35" aria-hidden="true" />
      <div className="container-x pb-14 pt-40 md:pb-20">
        {crumbs && <Breadcrumbs items={crumbs} tone="light" />}
        {eyebrow && <p className="eyebrow eyebrow-light mt-6 animate-fade-up">{eyebrow}</p>}
        <h1 className="mt-4 max-w-4xl animate-fade-up text-[2.6rem] leading-[1.05] text-ivory text-shadow md:text-4xl">{title}</h1>
        {intro && <div className="mt-6 max-w-2xl animate-fade-up text-lg text-ivory/90 [animation-delay:120ms]">{intro}</div>}
        {children}
      </div>
    </section>
  );
}

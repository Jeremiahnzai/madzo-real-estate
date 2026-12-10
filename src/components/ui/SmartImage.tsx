import { useCallback, useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { sizedUrl, srcSetFor } from '@/lib/images';
import { LogoMark } from './Logo';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> & {
  src: string;
  alt: string;
  /** Intrinsic size hints (prevent layout shift). */
  width: number;
  height: number;
  /** CSS sizes attribute for srcset selection. */
  sizes?: string;
  priority?: boolean;
  /** Extra classes on the wrapper (the wrapper owns the aspect ratio / size). */
  wrapperClassName?: string;
};

const WIDTHS = [480, 768, 1024, 1280, 1600, 1920];

/**
 * Responsive, lazy image with a styled fallback (sand background + logo mark)
 * shown if the source fails to load.
 */
export function SmartImage({ src, alt, width, height, sizes = '100vw', priority, className, wrapperClassName, ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ratio = width / height;
  // Images served from cache can finish before React attaches onLoad; check on mount too.
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) {
      if (node.naturalWidth > 0) setLoaded(true);
      else if (node.currentSrc) setFailed(true);
    }
  }, []);

  return (
    <span className={cn('relative block overflow-hidden bg-sand-200', wrapperClassName)}>
      {failed || !src ? (
        <span role="img" aria-label={alt} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-sand-200 text-ocean-700">
          <LogoMark className="h-10 w-14 opacity-70" />
          <span className="text-[0.65rem] font-semibold uppercase tracking-widest opacity-70">Image unavailable</span>
        </span>
      ) : (
        <img
          ref={imgRef}
          src={sizedUrl(src, Math.min(width, 1600), Math.round(Math.min(width, 1600) / ratio))}
          srcSet={srcSetFor(src, WIDTHS, ratio)}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          // fetchpriority is valid HTML; React 18 passes it through lower-cased.
          {...(priority ? { fetchpriority: 'high' } : {})}
          onError={() => setFailed(true)}
          onLoad={() => setLoaded(true)}
          className={cn(
            'h-full w-full object-cover transition-[opacity,transform] duration-500',
            loaded || priority ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...rest}
        />
      )}
    </span>
  );
}

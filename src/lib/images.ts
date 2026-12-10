/**
 * Responsive helpers for images.unsplash.com URLs. Other hosts are passed through
 * untouched, so admins can paste any image URL.
 */
const isUnsplash = (src: string) => src.startsWith('https://images.unsplash.com/');

export function sizedUrl(src: string, width: number, height?: number) {
  if (!isUnsplash(src)) return src;
  const url = new URL(src);
  url.searchParams.set('w', String(width));
  if (height) url.searchParams.set('h', String(height));
  else url.searchParams.delete('h');
  url.searchParams.set('fit', 'crop');
  url.searchParams.set('auto', 'format');
  if (!url.searchParams.get('q')) url.searchParams.set('q', '75');
  return url.toString();
}

/** srcset across common widths, preserving the aspect ratio when one is given. */
export function srcSetFor(src: string, widths: number[], ratio?: number) {
  if (!isUnsplash(src)) return undefined;
  return widths.map((w) => `${sizedUrl(src, w, ratio ? Math.round(w / ratio) : undefined)} ${w}w`).join(', ');
}

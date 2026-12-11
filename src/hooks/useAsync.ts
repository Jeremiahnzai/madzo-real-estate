import { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DATA_CHANGED_EVENT } from '@/services/api';

type Entry = { status: 'pending'; promise: Promise<void> } | { status: 'done'; value: unknown } | { status: 'error'; error: unknown };

/**
 * Loader results keyed by a stable string.
 * - At build time (pre-rendering) it collects what each page loaded.
 * - In the browser it holds that snapshot, embedded in the page, so the first
 *   render matches the pre-rendered HTML exactly (required for hydration).
 */
export type DataCache = Map<string, Entry>;
export const DataCacheContext = createContext<DataCache | null>(null);

const isServer = typeof window === 'undefined';

export function serializeDataCache(cache: DataCache): string {
  const out: Record<string, unknown> = {};
  for (const [k, e] of cache) if (e.status === 'done') out[k] = e.value;
  // Safe inside <script>: no "</script>" or HTML comment openers can survive.
  return JSON.stringify(out).replace(/</g, '\\u003c');
}

/** Loaders that failed during pre-rendering, with their errors. */
export function dataCacheErrors(cache: DataCache): { key: string; error: unknown }[] {
  const out: { key: string; error: unknown }[] = [];
  for (const [key, e] of cache) if (e.status === 'error') out.push({ key, error: e.error });
  return out;
}

export function parseDataCache(json: string | null | undefined): DataCache {
  const cache: DataCache = new Map();
  if (!json) return cache;
  try {
    for (const [k, value] of Object.entries(JSON.parse(json) as Record<string, unknown>)) cache.set(k, { status: 'done', value });
  } catch {
    /* a corrupt snapshot just means a normal client-side load */
  }
  return cache;
}

function readCache<T>(cache: DataCache | null, key: string | undefined, loader: () => Promise<T>): { hit: true; value: T } | { hit: false } {
  if (!cache || !key) return { hit: false };
  const entry = cache.get(key);
  if (entry?.status === 'done') return { hit: true, value: entry.value as T };
  if (!isServer || entry?.status === 'error') return { hit: false };
  if (entry?.status === 'pending') throw entry.promise;
  // Server: suspend until the data is in; React retries this component when the promise settles.
  const promise = loader().then(
    (value) => void cache.set(key, { status: 'done', value }),
    (error: unknown) => void cache.set(key, { status: 'error', error }),
  );
  cache.set(key, { status: 'pending', promise });
  throw promise;
}

/**
 * Runs an async loader and re-runs it when its dependencies change, or when
 * stored data changes (admin edits, new enquiries, other tabs).
 *
 * Pass a `key` (unique per loader + arguments) to make the result part of the
 * pre-rendered page. Without one, the hook renders its loading state at build time.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[], key?: string) {
  const cache = useContext(DataCacheContext);
  const initial = readCache(cache, key, loader);
  const [data, setData] = useState<T | undefined>(initial.hit ? initial.value : undefined);
  const [loading, setLoading] = useState(!initial.hit);
  const [error, setError] = useState<Error | null>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  // Snapshot data is refreshed once after mount (stored edits may differ) without flashing a loading state.
  const quietRefresh = useRef(initial.hit);

  const dataRef = useRef(data);
  dataRef.current = data;

  const run = useCallback(() => {
    let cancelled = false;
    const quiet = quietRefresh.current;
    quietRefresh.current = false;
    if (!quiet) setLoading(true);
    loaderRef
      .current()
      .then((d) => {
        if (cancelled) return;
        if (quiet) {
          // Refreshing pre-rendered data: usually identical, so skip the re-render. If stored edits differ,
          // apply them as a transition so React finishes hydrating any still-loading section first
          // instead of discarding its server HTML (React error #421).
          if (JSON.stringify(d) !== JSON.stringify(dataRef.current)) startTransition(() => setData(d));
          return;
        }
        setData(d);
        setError(null);
      })
      .catch((e: unknown) => {
        // A failed quiet refresh keeps the pre-rendered data on screen.
        if (!cancelled && !quiet) setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (!cancelled && !quiet) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => run(), [run]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const onChange = () => {
      cleanup?.();
      cleanup = run();
    };
    const onStorage = (e: StorageEvent) => e.key?.startsWith('madzo:') && onChange();
    window.addEventListener(DATA_CHANGED_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      cleanup?.();
      window.removeEventListener(DATA_CHANGED_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [run]);

  return { data, loading, error, reload: run };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { DATA_CHANGED_EVENT } from '@/services/api';

/**
 * Runs an async loader and re-runs it when its dependencies change, or when
 * stored data changes (admin edits, new enquiries, other tabs).
 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const run = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    loaderRef
      .current()
      .then((d) => !cancelled && (setData(d), setError(null)))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e : new Error(String(e))))
      .finally(() => !cancelled && setLoading(false));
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

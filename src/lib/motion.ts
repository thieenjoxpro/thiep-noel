import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function getMql(): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(QUERY)
    : null;
}

function subscribe(onChange: () => void): () => void {
  const mql = getMql();
  if (!mql) return () => {};
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

export function prefersReducedMotion(): boolean {
  return getMql()?.matches ?? false;
}

/** Live `prefers-reduced-motion: reduce` flag; re-renders when the OS setting changes. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}

/** Returns `cls` unless reduced motion is on, so the element keeps its resting pose. */
export function useAnim(): (cls: string) => string {
  const reduced = useReducedMotion();
  return (cls) => (reduced ? '' : cls);
}

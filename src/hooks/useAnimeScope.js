import { useEffect, useRef } from 'react';
import { createScope } from 'animejs';

/**
 * Safe Anime.js v4 React 19 hook.
 * Respects prefers-reduced-motion and cleans up animations on unmount/StrictMode remount.
 */
export function useAnimeScope(setupFn, deps = []) {
  const rootRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !rootRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const scope = createScope({ root: rootRef }).add((self) => {
      setupFn(self, rootRef.current);
    });

    return () => {
      scope.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return rootRef;
}

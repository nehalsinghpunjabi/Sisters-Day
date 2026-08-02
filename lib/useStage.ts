'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A stable function identity that always calls the latest callback.
 *
 * The acts schedule their whole timeline in one effect. Without this, a parent
 * passing an inline arrow would change the effect's dependencies on every
 * render and silently restart the scene mid-scene.
 */
export function useEventCallback<A extends unknown[]>(
  fn: (...args: A) => void
) {
  const ref = useRef(fn);

  useEffect(() => {
    ref.current = fn;
  });

  return useCallback((...args: A) => ref.current(...args), []);
}

/** Honours the OS "reduce motion" setting, reactively. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Keeps `--vh` pointing at the real viewport height so mobile browser
 * chrome can't clip the stage mid-scene.
 */
export function useViewportUnit() {
  useEffect(() => {
    const set = () => {
      document.documentElement.style.setProperty(
        '--vh',
        `${window.innerHeight * 0.01}px`
      );
    };
    set();
    window.addEventListener('resize', set);
    window.addEventListener('orientationchange', set);
    return () => {
      window.removeEventListener('resize', set);
      window.removeEventListener('orientationchange', set);
    };
  }, []);
}

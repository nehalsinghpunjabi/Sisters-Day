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
 * True on narrow viewports. Used to trade a little visual richness for frame
 * budget on phones, not to change the layout — that's all CSS.
 */
export function useIsCompact(query = '(max-width: 640px)') {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    setCompact(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCompact(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return compact;
}

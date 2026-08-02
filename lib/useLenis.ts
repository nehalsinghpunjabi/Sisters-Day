'use client';

import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';

type Options = {
  /** Element that owns the scrollbar. Defaults to the window. */
  wrapper?: RefObject<HTMLElement | null>;
  /** Element that actually moves. Required when `wrapper` is set. */
  content?: RefObject<HTMLElement | null>;
  enabled?: boolean;
};

/**
 * Scoped smooth scrolling.
 *
 * The stage itself never scrolls — only the letter does — so Lenis is
 * attached to that one container rather than the document.
 */
export function useLenis({ wrapper, content, enabled = true }: Options = {}) {
  useEffect(() => {
    if (!enabled) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const wrapperEl = wrapper ? wrapper.current : window;
    const contentEl = content?.current;
    if (!wrapperEl) return;
    if (wrapper && !contentEl) return;

    const lenis = new Lenis({
      wrapper: wrapperEl as HTMLElement | Window,
      content: contentEl ?? undefined,
      duration: 1.5,
      // Long, gentle deceleration — the scroll should coast, never snap.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      wheelMultiplier: 0.85,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [wrapper, content, enabled]);
}

'use client';

import { useEffect, useRef } from 'react';

export type CanvasScene = {
  /** Called on mount and on every resize, with CSS-pixel dimensions. */
  resize?: (w: number, h: number) => void;
  /** Called once per frame. `dt` is capped seconds since the last frame. */
  frame: (ctx: CanvasRenderingContext2D, dt: number, w: number, h: number) => void;
};

/**
 * Boilerplate for a DPR-correct, resize-aware, rAF-driven canvas.
 * The scene is read from a ref so a re-render never restarts the loop.
 */
export function useCanvas(makeScene: () => CanvasScene, deps: unknown[] = []) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const scene = makeScene();
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize?.(width, height);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // Cap dt so a backgrounded tab doesn't teleport every particle.
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      ctx.clearRect(0, 0, width, height);
      scene.frame(ctx, dt, width, height);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return canvasRef;
}

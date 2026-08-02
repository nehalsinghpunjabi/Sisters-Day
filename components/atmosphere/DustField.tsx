'use client';

import { useCanvas, type CanvasScene } from '@/lib/useCanvas';
import { usePrefersReducedMotion } from '@/lib/useStage';

type Mote = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  drift: number;
  alpha: number;
};

type Props = {
  /** 0–1. Scales both count and opacity, so the air can thicken per act. */
  density?: number;
  className?: string;
};

/**
 * Ambient dust: slow motes catching the key light. They drift upward at a
 * crawl and sway, which reads as still air rather than wind.
 */
export default function DustField({ density = 1, className }: Props) {
  const reduced = usePrefersReducedMotion();

  const canvasRef = useCanvas((): CanvasScene => {
    let motes: Mote[] = [];
    let time = 0;

    const spawn = (w: number, h: number): Mote => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.5 + Math.random() * 1.7,
      vx: (Math.random() - 0.5) * 4,
      vy: -(3 + Math.random() * 9),
      phase: Math.random() * Math.PI * 2,
      drift: 0.3 + Math.random() * 0.9,
      alpha: 0.12 + Math.random() * 0.4,
    });

    return {
      resize(w, h) {
        // Scale with area so a phone isn't as busy as a desktop.
        const target = Math.round(
          Math.min(120, Math.max(24, (w * h) / 15000)) * density
        );
        motes = Array.from({ length: target }, () => spawn(w, h));
      },
      frame(ctx, dt, w, h) {
        time += dt;
        ctx.globalCompositeOperation = 'lighter';

        for (const m of motes) {
          m.x += (m.vx + Math.sin(time * m.drift + m.phase) * 5) * dt;
          m.y += m.vy * dt;

          if (m.y < -12) {
            m.y = h + 12;
            m.x = Math.random() * w;
          }
          if (m.x < -12) m.x = w + 12;
          if (m.x > w + 12) m.x = -12;

          // Breathe each mote independently so the field never pulses as one.
          const twinkle = 0.72 + Math.sin(time * 0.8 + m.phase) * 0.28;
          const a = m.alpha * twinkle * density;

          const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
          g.addColorStop(0, `rgba(255, 238, 214, ${a})`);
          g.addColorStop(0.4, `rgba(244, 194, 194, ${a * 0.28})`);
          g.addColorStop(1, 'rgba(244, 194, 194, 0)');

          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
      },
    };
  }, [density]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ''}`}
    />
  );
}

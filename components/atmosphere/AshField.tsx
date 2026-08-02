'use client';

import type { RefObject } from 'react';
import { useCanvas, type CanvasScene } from '@/lib/useCanvas';
import { usePrefersReducedMotion } from '@/lib/useStage';
import { BURN_ORIGIN } from '@/lib/paper';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  age: number;
  life: number;
  /** Seconds spent glowing before it cools. */
  heat: number;
  phase: number;
  sway: number;
};

type Props = {
  /** The element being consumed — particles leave from its burn front. */
  sourceRef: RefObject<HTMLElement | null>;
  /** Live 0–1 burn progress, written every frame by the burn animation. */
  progressRef: RefObject<number>;
  active: boolean;
  /** Phones get a thinner field — same look, a third of the fill rate. */
  compact?: boolean;
};

const MAX_ASH = 190;
const MAX_SPARKS = 90;
const MAX_SMOKE = 34;

/**
 * Everything that leaves the paper: ash, sparks, and smoke.
 *
 * All three are emitted from the same expanding arc that the burn mask is
 * cutting, so the fire and its debris can never drift out of agreement. One
 * canvas and one rAF loop for all of it.
 */
export default function AshField({
  sourceRef,
  progressRef,
  active,
  compact = false,
}: Props) {
  const reduced = usePrefersReducedMotion();

  const canvasRef = useCanvas((): CanvasScene => {
    const ash: Particle[] = [];
    const sparks: Particle[] = [];
    const smoke: Particle[] = [];

    const budget = compact ? 0.55 : 1;
    const maxAsh = Math.round(MAX_ASH * budget);
    const maxSparks = Math.round(MAX_SPARKS * budget);
    const maxSmoke = Math.round(MAX_SMOKE * budget);

    let ashDebt = 0;
    let sparkDebt = 0;
    let smokeDebt = 0;
    let time = 0;

    /*
     * Reading the paper's box forces a synchronous layout, and the burn has
     * just written transforms to it. The paper moves slowly enough that
     * refreshing this every few frames is indistinguishable, and it keeps the
     * emitter off the layout critical path on phones.
     */
    let cachedRect: DOMRect | null = null;
    let sinceMeasure = 99;

    return {
      frame(ctx, dt, w, h) {
        time += dt;

        const el = sourceRef.current;
        const progress = progressRef.current ?? 0;

        if (active && el && progress > 0.001 && progress < 1) {
          if (++sinceMeasure >= 4 || !cachedRect) {
            cachedRect = el.getBoundingClientRect();
            sinceMeasure = 0;
          }
          const rect = cachedRect;
          // The same corner and radius the burn gradient uses.
          const originX = rect.left + rect.width * BURN_ORIGIN.x;
          const originY = rect.top + rect.height * BURN_ORIGIN.y;
          const radius = progress * 1.42;

          // Emission swells mid-burn and tapers at both ends.
          const intensity = Math.sin(Math.PI * Math.min(progress, 1)) ** 0.7;

          /** A point somewhere on the arc currently alight. */
          const onFront = () => {
            const angle = Math.random() * Math.PI * 2;
            const jitter = 1 + (Math.random() - 0.5) * 0.07;
            // Elliptical, because the gradient is mapped to the paper's box.
            const x = originX + Math.cos(angle) * radius * rect.width * jitter;
            const y = originY + Math.sin(angle) * radius * rect.height * jitter;
            return { x, y };
          };

          /** Only spawn where the arc is actually crossing the paper. */
          const onPaper = (p: { x: number; y: number }) =>
            p.x > rect.left - 24 &&
            p.x < rect.right + 24 &&
            p.y > rect.top - 24 &&
            p.y < rect.bottom + 24;

          ashDebt += intensity * 130 * budget * dt;
          while (ashDebt >= 1) {
            ashDebt -= 1;
            const p = onFront();
            if (!onPaper(p) || ash.length >= maxAsh) continue;
            ash.push({
              x: p.x,
              y: p.y,
              vx: (Math.random() - 0.5) * 26,
              vy: -(22 + Math.random() * 58),
              size: 0.9 + Math.random() * 3.4,
              rot: Math.random() * Math.PI,
              spin: (Math.random() - 0.5) * 3.4,
              age: 0,
              life: 2.6 + Math.random() * 3.8,
              heat: 0.2 + Math.random() * 0.8,
              phase: Math.random() * Math.PI * 2,
              sway: 0.6 + Math.random() * 1.5,
            });
          }

          // Sparks: fewer, faster, brighter, gone almost at once.
          sparkDebt += intensity * 26 * budget * dt;
          while (sparkDebt >= 1) {
            sparkDebt -= 1;
            const p = onFront();
            if (!onPaper(p) || sparks.length >= maxSparks) continue;
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
            const speed = 90 + Math.random() * 150;
            sparks.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              size: 0.6 + Math.random() * 1.1,
              rot: 0,
              spin: 0,
              age: 0,
              life: 0.34 + Math.random() * 0.5,
              heat: 1,
              phase: Math.random() * Math.PI * 2,
              sway: 2 + Math.random() * 3,
            });
          }

          // Smoke: slow, wide, barely there.
          smokeDebt += intensity * 9 * budget * dt;
          while (smokeDebt >= 1) {
            smokeDebt -= 1;
            const p = onFront();
            if (!onPaper(p) || smoke.length >= maxSmoke) continue;
            smoke.push({
              x: p.x,
              y: p.y,
              vx: (Math.random() - 0.5) * 12,
              vy: -(14 + Math.random() * 22),
              size: 16 + Math.random() * 30,
              rot: Math.random() * Math.PI,
              spin: (Math.random() - 0.5) * 0.5,
              age: 0,
              life: 3.4 + Math.random() * 3,
              heat: 0,
              phase: Math.random() * Math.PI * 2,
              sway: 0.3 + Math.random() * 0.6,
            });
          }
        }

        // --- Smoke, first and underneath everything else. ---
        ctx.globalCompositeOperation = 'source-over';
        for (let i = smoke.length - 1; i >= 0; i--) {
          const s = smoke[i];
          s.age += dt;
          if (s.age > s.life || s.y < -160) {
            smoke.splice(i, 1);
            continue;
          }
          const t = s.age / s.life;
          s.vy -= 5 * dt;
          s.x += (s.vx + Math.sin(time * s.sway + s.phase) * 14) * dt;
          s.y += s.vy * dt;
          s.rot += s.spin * dt;

          // Puffs expand and thin as they rise, the way real smoke does.
          const spread = s.size * (1 + t * 2.4);
          const alpha = Math.sin(Math.PI * t) * 0.075;

          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, spread);
          g.addColorStop(0, `rgba(78, 70, 62, ${alpha})`);
          g.addColorStop(0.55, `rgba(58, 52, 46, ${alpha * 0.55})`);
          g.addColorStop(1, 'rgba(48, 44, 40, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, spread, 0, Math.PI * 2);
          ctx.fill();
        }

        // --- Ash and sparks, additive so they read as light. ---
        ctx.globalCompositeOperation = 'lighter';

        for (let i = ash.length - 1; i >= 0; i--) {
          const f = ash[i];
          f.age += dt;
          if (f.age > f.life || f.y < -40) {
            ash.splice(i, 1);
            continue;
          }

          const t = f.age / f.life;
          // Thermals keep pulling; drag bleeds off the sideways speed.
          f.vy -= 16 * dt;
          f.vx *= 1 - 0.6 * dt;
          f.x += (f.vx + Math.sin(time * f.sway + f.phase) * 16) * dt;
          f.y += f.vy * dt;
          f.rot += f.spin * dt;

          const fade = t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9;
          const glow = Math.max(0, 1 - f.age / f.heat);
          const size = f.size * (1 - t * 0.45);

          if (glow > 0.02) {
            const r = size * 6;
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
            g.addColorStop(0, `rgba(255, 176, 92, ${0.5 * glow * fade})`);
            g.addColorStop(0.35, `rgba(230, 199, 139, ${0.2 * glow * fade})`);
            g.addColorStop(1, 'rgba(230, 199, 139, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          // Hot flakes read orange; cooled ones settle to warm grey.
          const red = Math.round(190 + 65 * glow);
          const green = Math.round(178 + 20 * glow);
          const blue = Math.round(168 - 90 * glow);
          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${0.5 * fade})`;
          ctx.fillRect(-size / 2, -size / 2, size, size * 0.7);
          ctx.restore();
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.age += dt;
          if (s.age > s.life) {
            sparks.splice(i, 1);
            continue;
          }

          const t = s.age / s.life;
          // Shot out, then slowed hard and caught by the updraught.
          s.vx *= 1 - 2.6 * dt;
          s.vy *= 1 - 2.2 * dt;
          s.vy -= 26 * dt;
          const px = s.x;
          const py = s.y;
          s.x += (s.vx + Math.sin(time * s.sway + s.phase) * 22) * dt;
          s.y += s.vy * dt;

          const fade = (1 - t) ** 1.6;

          // A short streak along its own path, not a dot.
          ctx.strokeStyle = `rgba(255, 214, 150, ${0.75 * fade})`;
          ctx.lineWidth = s.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          const r = s.size * 5;
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
          g.addColorStop(0, `rgba(255, 236, 200, ${0.6 * fade})`);
          g.addColorStop(1, 'rgba(255, 160, 70, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        void w;
        void h;
      },
    };
  }, [active]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

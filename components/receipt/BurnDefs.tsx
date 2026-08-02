'use client';

import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import { BURN_ORIGIN } from '@/lib/paper';

/**
 * The burn.
 *
 * A fractal-noise field is added to a diagonal gradient, then hard-thresholded
 * by a steep `feComponentTransfer`. Sweeping the threshold turns a static noise
 * field into an advancing, ragged burn line — organic, and cheap enough to run
 * at 60fps because only one attribute changes per frame.
 *
 * Two masks are produced from the same field:
 *   - `paper`, which is what remains of the receipt
 *   - `ember`, thresholded slightly behind it, so the strip of ember that
 *     survives just past the paper's edge becomes the glowing rim
 *
 * The mask lives in objectBoundingBox units, so one definition fits the
 * receipt at any size without recalculating anything on resize.
 */

/** Steepness of the threshold. Higher = harder, more paper-like edge. */
const SLOPE = 16;
/** Threshold sweep, chosen so p=0 is fully intact and p=1 is fully gone. */
const INTERCEPT_START = 2.6;
const INTERCEPT_END = -21;
/** How far the ember lags the paper. Sets the width of the glowing rim. */
const EMBER_LAG = 2.3;
/** How much the rim is allowed to swell and shrink as it breathes. */
const EMBER_LIVELINESS = 0.55;

type Props = {
  id: string;
  progress: MotionValue<number>;
  /**
   * Live 0–1 flicker. Widens and narrows the ember rim so the burning edge
   * moves even between frames of the sweep — a fire is never still.
   */
  flicker?: MotionValue<number>;
};

export default function BurnDefs({ id, progress, flicker }: Props) {
  const paperFuncs = useRef<SVGFEFuncRElement[]>([]);
  const emberFuncs = useRef<SVGFEFuncRElement[]>([]);

  useEffect(() => {
    const apply = () => {
      const p = progress.get();
      const heat = flicker ? flicker.get() : 0.5;
      const intercept = INTERCEPT_START + (INTERCEPT_END - INTERCEPT_START) * p;
      const lag = EMBER_LAG + (heat - 0.5) * 2 * EMBER_LIVELINESS;

      for (const node of paperFuncs.current) {
        node?.setAttribute('intercept', String(intercept));
      }
      for (const node of emberFuncs.current) {
        node?.setAttribute('intercept', String(intercept + lag));
      }
    };

    apply();
    const stops = [progress.on('change', apply)];
    if (flicker) stops.push(flicker.on('change', apply));
    return () => stops.forEach((stop) => stop());
  }, [progress, flicker]);

  const collect =
    (store: React.RefObject<SVGFEFuncRElement[]>, index: number) =>
    (node: SVGFEFuncRElement | null) => {
      if (node) store.current[index] = node;
    };

  const channels = ['R', 'G', 'B'] as const;

  const renderFilter = (
    filterId: string,
    seedOffset: number,
    store: React.RefObject<SVGFEFuncRElement[]>,
    startIntercept: number
  ) => (
    <filter
      id={filterId}
      x="0"
      y="0"
      width="100%"
      height="100%"
      colorInterpolationFilters="sRGB"
    >
      {/* Paper fibre. Stretched vertically to echo a tall, narrow receipt. */}
      <feTurbulence
        type="fractalNoise"
        baseFrequency="9 4"
        numOctaves="4"
        seed={17 + seedOffset}
        result="noise"
      />
      {/* Flatten the noise to grey with a solid alpha. */}
      <feColorMatrix
        in="noise"
        type="matrix"
        values="0.34 0.34 0.34 0 0
                0.34 0.34 0.34 0 0
                0.34 0.34 0.34 0 0
                0    0    0    0 1"
        result="grain"
      />
      {/* field = 0.72·gradient + 0.42·grain − 0.07 */}
      <feComposite
        in="SourceGraphic"
        in2="grain"
        operator="arithmetic"
        k1="0"
        k2="0.72"
        k3="0.42"
        k4="-0.07"
        result="field"
      />
      {/* The sweep. Only `intercept` is animated. */}
      <feComponentTransfer in="field" result="cut">
        {channels.map((channel, i) => {
          const Func = `feFunc${channel}` as 'feFuncR';
          return (
            <Func
              key={channel}
              ref={collect(store, i)}
              type="linear"
              slope={SLOPE}
              intercept={startIntercept}
            />
          );
        })}
        <feFuncA type="linear" slope="0" intercept="1" />
      </feComponentTransfer>
      {/* A breath of blur so the burn line isn't aliased. */}
      <feGaussianBlur in="cut" stdDeviation="0.0022" />
    </filter>
  );

  return (
    <svg
      aria-hidden
      focusable="false"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        {/*
          Black burns first, so the darkest point is where the paper catches.
          A radial gradient anchored on one corner makes the burn spread
          outward as an arc from that corner, the way a real edge takes.
        */}
        <radialGradient
          id={`${id}-gradient`}
          cx={BURN_ORIGIN.x}
          cy={BURN_ORIGIN.y}
          r="1.42"
        >
          <stop offset="0%" stopColor="#000000" />
          <stop offset="100%" stopColor="#ffffff" />
        </radialGradient>

        {renderFilter(`${id}-filter-paper`, 0, paperFuncs, INTERCEPT_START)}
        {renderFilter(
          `${id}-filter-ember`,
          0,
          emberFuncs,
          INTERCEPT_START + EMBER_LAG
        )}

        <mask
          id={`${id}-mask-paper`}
          maskUnits="objectBoundingBox"
          maskContentUnits="objectBoundingBox"
          x="0"
          y="0"
          width="1"
          height="1"
        >
          <rect
            x="0"
            y="0"
            width="1"
            height="1"
            fill={`url(#${id}-gradient)`}
            filter={`url(#${id}-filter-paper)`}
          />
        </mask>

        <mask
          id={`${id}-mask-ember`}
          maskUnits="objectBoundingBox"
          maskContentUnits="objectBoundingBox"
          x="0"
          y="0"
          width="1"
          height="1"
        >
          <rect
            x="0"
            y="0"
            width="1"
            height="1"
            fill={`url(#${id}-gradient)`}
            filter={`url(#${id}-filter-ember)`}
          />
        </mask>
      </defs>
    </svg>
  );
}

/** Small deterministic helpers that give the receipt its physical detail. */

/**
 * A torn thermal-printer edge: alternating teeth along the top and bottom,
 * left as a `clip-path` polygon. X is expressed as a percentage so it scales,
 * Y in pixels so the teeth stay the same size on any receipt length.
 */
export function serratedClipPath(teeth = 28, amplitude = 5): string {
  const points: string[] = [];

  for (let i = 0; i <= teeth; i++) {
    const x = ((i / teeth) * 100).toFixed(3);
    const y = i % 2 === 0 ? '0px' : `${amplitude}px`;
    points.push(`${x}% ${y}`);
  }

  for (let i = teeth; i >= 0; i--) {
    const x = ((i / teeth) * 100).toFixed(3);
    const y =
      i % 2 === 0 ? '100%' : `calc(100% - ${amplitude}px)`;
    points.push(`${x}% ${y}`);
  }

  return `polygon(${points.join(', ')})`;
}

/**
 * The receipt's edge, computed once. Shared by the paper and the ember layers
 * so the glowing rim traces exactly the same tear.
 */
export const RECEIPT_CLIP = serratedClipPath(30, 5);

/**
 * Nobody sets a receipt down square. Applied to the wrapper rather than the
 * paper itself, so the ember layers stay registered with the burn.
 */
export const PAPER_SKEW = -0.7;

/**
 * Where the paper catches, in fractions of the receipt's own box.
 *
 * Shared by the burn gradient and the ash emitter so the sparks always leave
 * from the arc that is actually alight. Bottom-right: the corner furthest from
 * the lamp, and the one nearest the edge of the desk.
 */
export const BURN_ORIGIN = { x: 0.86, y: 0.96 } as const;

/**
 * A plausible barcode. Deterministic from the seed so it never flickers
 * between renders, and never accidentally encodes anything real.
 */
export function barcodeBars(seed: string, count = 54): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    // Widths of 1–4, biased toward thin bars.
    bars.push(1 + (Math.abs(hash) % 7 > 4 ? 2 : Math.abs(hash) % 3));
  }
  return bars;
}

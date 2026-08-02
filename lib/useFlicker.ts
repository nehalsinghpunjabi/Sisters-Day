'use client';

import { useAnimationFrame, useMotionValue } from 'framer-motion';

/**
 * A 0–1 firelight flicker.
 *
 * Three sine waves at unrelated frequencies, so the pattern never audibly
 * repeats within the length of the burn. Written straight into a MotionValue
 * on the animation frame — nothing here triggers a React render.
 */
export function useFlicker(active: boolean) {
  const flicker = useMotionValue(0.5);

  useAnimationFrame((elapsed) => {
    if (!active) return;
    const t = elapsed / 1000;
    const wave =
      0.5 * Math.sin(t * 7.3) +
      0.3 * Math.sin(t * 13.7 + 1.1) +
      0.2 * Math.sin(t * 23.1 + 2.3);
    flicker.set(0.5 + 0.5 * wave);
  });

  return flicker;
}

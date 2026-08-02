'use client';

import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';
import { between, randomFor } from '@/lib/random';

const DOTS = '.'.repeat(120);

type Props = {
  label: string;
  value: string;
  delay: number;
  /** Totals and status print heavier, the way a receipt emphasises them. */
  emphasis?: 'normal' | 'strong';
};

/**
 * One printed line.
 *
 * Real thermal printers are imperfect in specific ways: the paper feeds very
 * slightly askew, the head puts down uneven ink, and every so often a patch
 * comes out weak. Each line here gets its own version of all three, seeded
 * from its own text so it's identical on every render and on the server.
 */
function ReceiptLine({ label, value, delay, emphasis = 'normal' }: Props) {
  const strong = emphasis === 'strong';

  const flaws = useMemo(() => {
    const rng = randomFor(`line:${label}`);
    const rotate = between(rng, -0.34, 0.34);
    const shift = between(rng, -1.3, 1.3);
    // Ink density. Emphasised lines are struck twice, so they stay dark.
    const ink = strong ? between(rng, 0.94, 1) : between(rng, 0.76, 1);
    const valueInk = strong ? ink : Math.min(1, ink + between(rng, -0.1, 0.12));

    // Roughly a third of lines come out with a weak patch somewhere.
    const weak = rng() < 0.34;
    const start = between(rng, 10, 62);
    const width = between(rng, 9, 22);
    const depth = between(rng, 0.42, 0.72);
    const fade = weak
      ? `linear-gradient(90deg, #000 0%, #000 ${start}%, rgba(0,0,0,${depth}) ${
          start + width / 2
        }%, #000 ${start + width}%, #000 100%)`
      : undefined;

    return { rotate, shift, ink, valueInk, fade };
  }, [label, strong]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 5, filter: 'blur(3px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.85, delay, ease: EASE_OUT }}
      style={{
        rotate: flaws.rotate,
        x: flaws.shift,
        ...(flaws.fade
          ? { WebkitMaskImage: flaws.fade, maskImage: flaws.fade }
          : null),
      }}
      className="flex items-baseline text-paper-ink"
    >
      <span
        style={{ opacity: flaws.ink }}
        className={`whitespace-nowrap ${
          strong ? 'font-bold tracking-widest' : 'tracking-wide'
        }`}
      >
        {strong ? label.toUpperCase() : label}
      </span>

      <span
        aria-hidden
        className="relative mx-1.5 min-w-0 flex-1 self-stretch overflow-hidden"
      >
        <span
          style={{ opacity: flaws.ink * 0.62 }}
          className="absolute inset-x-0 bottom-0 block -translate-y-[0.14em] whitespace-nowrap leading-none text-paper-faint"
        >
          {DOTS}
        </span>
      </span>

      <span
        style={{ opacity: flaws.valueInk }}
        className={`whitespace-nowrap ${
          strong ? 'font-bold tracking-wide' : ''
        }`}
      >
        {value}
      </span>
    </motion.div>
  );
}

/**
 * All fifteen lines are static once printed. Memoising them means the two
 * state changes the act does make — fitting the paper, and lighting it —
 * don't re-render the entire receipt.
 */
export default memo(ReceiptLine);

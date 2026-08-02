'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';

type Props = {
  onSkip: () => void;
  /** Seconds of stillness before the control is offered at all. */
  after?: number;
};

/**
 * A way out, for anyone who has seen it before.
 *
 * Deliberately faint and slow to arrive — it should never compete with the
 * scene. It stays in the tab order the whole time even while invisible, and
 * focusing it brings it fully into view, so it is never a trap for anyone
 * navigating by keyboard.
 */
export default function SkipHint({ onSkip, after = 6 }: Props) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setShown(true), after * 1000);
    return () => window.clearTimeout(id);
  }, [after]);

  return (
    <motion.button
      type="button"
      onClick={onSkip}
      initial={false}
      animate={{
        opacity: shown ? 1 : 0,
        pointerEvents: shown ? 'auto' : 'none',
      }}
      transition={{ duration: 2, ease: EASE_OUT }}
      className="fixed bottom-7 right-7 z-[60] rounded-full px-3 py-1.5 font-sans text-[9.5px] uppercase tracking-widest2 text-ink-secondary/70 transition-colors duration-500 hover:text-ink-primary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
    >
      Skip
    </motion.button>
  );
}

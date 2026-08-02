'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OPENING_LINES } from '@/lib/content';
import { DUR, EASE_OUT, EASE_SOFT, REST } from '@/lib/motion';
import { useEventCallback } from '@/lib/useStage';
import DustField from '@/components/atmosphere/DustField';

type Props = {
  onComplete: () => void;
  reduced: boolean;
};

/**
 * The overture. Two lines, alone in the dark, each given room to land.
 * Nothing else is on screen — that emptiness is the point.
 */
export default function OpeningAct({
  onComplete: onCompleteProp,
  reduced,
}: Props) {
  const onComplete = useEventCallback(onCompleteProp);

  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  const inDur = reduced ? 0.4 : DUR.lineIn;
  const holdDur = reduced ? 1.2 : DUR.lineHold;
  const outDur = reduced ? 0.4 : DUR.lineOut;

  useEffect(() => {
    const timers: number[] = [];
    const wait = (s: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, s * 1000));

    const isLast = index === OPENING_LINES.length - 1;

    // Black before the first word, so the fade-in is felt. Black between the
    // two lines, so the second one lands on its own.
    const lead = reduced
      ? 0.3
      : index === 0
        ? DUR.bootBlack
        : DUR.betweenLines;

    // And black again at the end, before the desk appears.
    const tail = isLast ? (reduced ? 0.3 : REST.afterOpening) : 0;

    wait(lead, () => setVisible(true));
    wait(lead + inDur + holdDur, () => setVisible(false));
    wait(lead + inDur + holdDur + outDur + tail, () => {
      if (isLast) onComplete();
      else setIndex((i) => i + 1);
    });

    return () => timers.forEach(window.clearTimeout);
  }, [index, onComplete, reduced, inDur, holdDur, outDur]);

  return (
    <div className="stage-layer bg-ink-bg px-6">
      <DustField density={0.45} />

      {/* A single faint warm source, far off. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(46%_38%_at_50%_46%,rgba(244,194,194,0.05),transparent_70%)]"
      />

      <AnimatePresence mode="wait">
        {visible && (
          <motion.p
            key={index}
            initial={{
              opacity: 0,
              filter: 'blur(10px)',
              letterSpacing: '0.34em',
              y: 10,
            }}
            animate={{
              opacity: 1,
              filter: 'blur(0px)',
              letterSpacing: '0.14em',
              y: 0,
              transition: { duration: inDur, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              filter: 'blur(8px)',
              letterSpacing: '0.2em',
              transition: { duration: outDur, ease: EASE_SOFT },
            }}
            className="text-balance max-w-3xl text-center font-display text-[clamp(1.5rem,5.2vw,3.1rem)] font-normal leading-[1.35] text-ink-primary"
          >
            {OPENING_LINES[index]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

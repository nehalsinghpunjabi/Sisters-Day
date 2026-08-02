'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { CREDITS, CREDITS_CLOSING, CREDITS_WISH } from '@/lib/content';
import { DUR, EASE_OUT, EASE_SOFT, REST } from '@/lib/motion';
import { useEventCallback } from '@/lib/useStage';

type Props = {
  onComplete: () => void;
  reduced: boolean;
};

/** Pixels per second. Slow enough to read twice. */
const SCROLL_SPEED = 78;

type Phase = 'roll' | 'closing' | 'wish';

/**
 * End credits, and then the thing the credits were clearing space for.
 *
 * The roll is measured in constant pixels per second so it reads at the same
 * speed on a phone as on a monitor. What follows it is deliberately slower:
 * black, silence, one statement, more silence, then the wish.
 */
export default function CreditsAct({
  onComplete: onCompleteProp,
  reduced,
}: Props) {
  // Stable, so measuring and re-rendering never restarts the roll.
  const onComplete = useEventCallback(onCompleteProp);

  const listRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>('roll');

  // The roll.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const viewport = window.innerHeight;
    const contentHeight = list.offsetHeight;
    const from = viewport * 0.9;
    const to = -contentHeight - viewport * 0.15;
    const distance = from - to;
    const duration = reduced ? 5 : Math.min(30, distance / SCROLL_SPEED);

    y.set(from);
    setReady(true);

    const controls = animate(y, to, { duration, ease: 'linear' });
    const next = window.setTimeout(
      () => setPhase('closing'),
      (duration + (reduced ? 0.5 : REST.beforeCreditsClosing)) * 1000
    );

    return () => {
      controls.stop();
      window.clearTimeout(next);
    };
  }, [reduced, y]);

  // Statement, then silence, then the wish, then out.
  useEffect(() => {
    if (phase === 'roll') return;
    const wait =
      phase === 'closing'
        ? reduced
          ? 1.6
          : DUR.creditsClosingIn + REST.beforeCreditsWish
        : reduced
          ? 1.6
          : DUR.creditsWishIn + REST.afterCreditsWish;

    const id = window.setTimeout(
      () => (phase === 'closing' ? setPhase('wish') : onComplete()),
      wait * 1000
    );
    return () => window.clearTimeout(id);
  }, [phase, reduced, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 2 } }}
      transition={{ duration: reduced ? 0.5 : 2.4, ease: EASE_SOFT }}
      className="stage-layer overflow-hidden bg-ink-bg px-6"
    >
      <AnimatePresence mode="wait">
        {phase === 'roll' && (
          <motion.div
            key="roll"
            exit={{ opacity: 0, transition: { duration: 1.8 } }}
            className="absolute inset-0"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
            }}
          >
            <motion.div
              ref={listRef}
              style={{ y, opacity: ready ? 1 : 0 }}
              className="absolute inset-x-0 top-0 flex flex-col items-center gap-[18vh] px-6 text-center"
            >
              {CREDITS.map((credit) => (
                <div key={credit.role} className="max-w-xl">
                  <p className="font-sans text-[10px] uppercase tracking-widest3 text-ink-secondary sm:text-[11px]">
                    {credit.role}
                  </p>
                  <p className="text-balance mt-5 font-display text-[clamp(1.5rem,5vw,2.6rem)] font-normal leading-[1.35] text-ink-primary">
                    {credit.name}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {phase === 'closing' && (
          <motion.div
            key="closing"
            exit={{ opacity: 0, transition: { duration: 1.6 } }}
            className="relative z-10 mx-auto max-w-2xl text-center"
          >
            {CREDITS_CLOSING.map((line, i) => (
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: reduced ? 0.5 : 2.4,
                  delay: reduced ? 0 : i * 1.9,
                  ease: EASE_OUT,
                }}
                className={
                  i === 0
                    ? 'text-balance font-serif text-[clamp(1.15rem,3.8vw,1.8rem)] font-light leading-[1.6] text-ink-secondary'
                    : 'text-balance mt-8 font-display text-[clamp(1.5rem,5.2vw,2.7rem)] leading-[1.35] text-ink-primary'
                }
              >
                {line}
              </motion.p>
            ))}
          </motion.div>
        )}

        {phase === 'wish' && (
          <motion.p
            key="wish"
            initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, transition: { duration: 1.8 } }}
            transition={{ duration: reduced ? 0.5 : 3, ease: EASE_OUT }}
            className="relative z-10 text-balance text-center font-display text-[clamp(1.9rem,7vw,3.6rem)] leading-[1.3] text-gold"
          >
            {CREDITS_WISH}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onComplete}
        className="absolute bottom-9 right-8 z-20 rounded-full px-3 py-1.5 font-sans text-[10px] uppercase tracking-widest2 text-ink-secondary/70 transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
      >
        Skip
      </button>
    </motion.div>
  );
}

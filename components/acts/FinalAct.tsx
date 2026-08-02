'use client';

import { motion } from 'framer-motion';
import { FINALE } from '@/lib/content';
import { EASE_OUT, REST } from '@/lib/motion';
import DustField from '@/components/atmosphere/DustField';

type Props = {
  onFold: () => void;
  reduced: boolean;
};

/**
 * The thank-you, and then one last thing to do with it.
 *
 * Nothing here is asked of anyone quickly: the button doesn't arrive until the
 * words have been allowed to sit.
 */
export default function FinalAct({ onFold, reduced }: Props) {
  const at = (t: number) => (reduced ? Math.min(t * 0.2, 0.6) : t);
  const lastLineAt = 1.2 + (FINALE.lines.length - 1) * 2.4;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.8 } }}
      transition={{ duration: reduced ? 0.6 : 2.6, ease: EASE_OUT }}
      className="stage-layer bg-ink-bg px-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_42%_at_50%_44%,rgba(244,194,194,0.07),transparent_72%)]"
      />
      <DustField density={0.55} />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="space-y-3 sm:space-y-5">
          {FINALE.lines.map((line, i) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 22, filter: 'blur(9px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: reduced ? 0.5 : 2.8,
                delay: at(1.2 + i * 2.4),
                ease: EASE_OUT,
              }}
              className={`text-balance font-display leading-[1.28] ${
                i === 0
                  ? 'text-[clamp(1.5rem,5.4vw,3.2rem)] text-ink-primary/85'
                  : 'text-[clamp(2.4rem,9vw,5rem)] text-ink-primary'
              }`}
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0.5 : 2.6, delay: at(lastLineAt + 1.8) }}
          className="mt-12 font-hand text-[clamp(1.15rem,3.6vw,1.6rem)] text-ink-secondary sm:mt-16"
        >
          {FINALE.signature}
        </motion.p>

        <motion.button
          type="button"
          onClick={onFold}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0.5 : 2.2,
            delay: at(lastLineAt + 1.8 + REST.beforeFoldAction),
            ease: EASE_OUT,
          }}
          className="group mt-16 rounded-full border border-gold/25 bg-gold/[0.04] px-8 py-3.5 font-sans text-[10.5px] uppercase tracking-widest2 text-gold transition-all duration-700 hover:border-gold/50 hover:bg-gold/[0.09] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/70 sm:mt-20"
        >
          {FINALE.action}
        </motion.button>
      </div>
    </motion.div>
  );
}

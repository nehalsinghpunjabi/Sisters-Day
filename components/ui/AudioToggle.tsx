'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '@/components/audio/AudioProvider';
import { EASE_OUT } from '@/lib/motion';

/**
 * The only control on screen for most of the piece.
 * Muted by default — sound is offered, never imposed.
 */
export default function AudioToggle() {
  const { enabled, toggle } = useAudio();

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute the music' : 'Play the music'}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 2, delay: 2.4, ease: EASE_OUT }}
      className="glass group fixed right-5 top-5 z-[60] flex items-center gap-2.5 rounded-full py-2 pl-3 pr-3.5 text-ink-secondary transition-colors duration-500 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/50 sm:right-7 sm:top-7"
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {enabled ? (
            <motion.span
              key="on"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.35 }}
            >
              <Volume2 className="h-4 w-4 text-gold" strokeWidth={1.35} />
            </motion.span>
          ) : (
            <motion.span
              key="off"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.35 }}
            >
              <VolumeX className="h-4 w-4" strokeWidth={1.35} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      <span className="font-sans text-[9.5px] uppercase tracking-widest2">
        {enabled ? 'Sound on' : 'Sound off'}
      </span>
    </motion.button>
  );
}

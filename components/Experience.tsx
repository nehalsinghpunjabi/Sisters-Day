'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { AudioProvider } from '@/components/audio/AudioProvider';
import Atmosphere from '@/components/atmosphere/Atmosphere';
import AudioToggle from '@/components/ui/AudioToggle';
import SkipHint from '@/components/ui/SkipHint';
import OpeningAct from '@/components/acts/OpeningAct';
import ReceiptAct from '@/components/acts/ReceiptAct';
import LetterAct from '@/components/acts/LetterAct';
import { usePrefersReducedMotion, useViewportUnit } from '@/lib/useStage';

/*
 * The last three acts can't be reached for a couple of minutes, so they are
 * split out of the initial bundle and warmed in the background once the
 * letter is on screen. By the time anyone gets there, they're already loaded.
 */
const CreditsAct = dynamic(() => import('@/components/acts/CreditsAct'), {
  ssr: false,
});
const FinalAct = dynamic(() => import('@/components/acts/FinalAct'), {
  ssr: false,
});
const FoldAct = dynamic(() => import('@/components/acts/FoldAct'), {
  ssr: false,
});

type Act = 'opening' | 'receipt' | 'letter' | 'credits' | 'final' | 'fold';

const NEXT: Record<Act, Act> = {
  opening: 'receipt',
  receipt: 'letter',
  letter: 'credits',
  credits: 'final',
  final: 'fold',
  fold: 'fold',
};

const ACTS = Object.keys(NEXT) as Act[];

/** Announced to screen readers when the scene changes. */
const ANNOUNCEMENT: Record<Act, string> = {
  opening: 'Opening.',
  receipt: 'A receipt on a desk.',
  letter: 'A handwritten letter. Scroll to read it.',
  credits: 'Closing credits.',
  final: 'Thank you.',
  fold: 'The letter is folded away.',
};

function Stage() {
  const reduced = usePrefersReducedMotion();
  useViewportUnit();

  const [act, setAct] = useState<Act>('opening');
  /**
   * The letter is mounted before the receipt act ends, so it can surface
   * from behind the paper rather than replacing it.
   */
  const [letterCued, setLetterCued] = useState(false);
  /** Bumped on replay to force every act to remount from the top. */
  const [run, setRun] = useState(0);

  const advance = useCallback(() => {
    setAct((current) => {
      if (current === 'receipt') setLetterCued(true);
      return NEXT[current];
    });
  }, []);

  /**
   * `?act=letter` jumps straight to a scene. Handy for proofreading the copy
   * without sitting through the whole piece.
   */
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('act');
    if (requested && (ACTS as string[]).includes(requested)) {
      const target = requested as Act;
      if (target === 'letter') setLetterCued(true);
      setAct(target);
    }
  }, []);

  // Warm the late chunks while there's plenty of time to spare.
  useEffect(() => {
    if (act !== 'receipt' && act !== 'letter') return;
    void import('@/components/acts/CreditsAct');
    void import('@/components/acts/FinalAct');
    void import('@/components/acts/FoldAct');
  }, [act]);

  const replay = useCallback(() => {
    setLetterCued(false);
    setAct('opening');
    setRun((n) => n + 1);
  }, []);

  const cueLetter = useCallback(() => setLetterCued(true), []);
  const toLetter = useCallback(() => setAct('letter'), []);
  const toCredits = useCallback(() => setAct('credits'), []);
  const toFold = useCallback(() => setAct('fold'), []);

  const showLetter = act === 'letter' || (act === 'receipt' && letterCued);

  return (
    <main className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-ink-bg">
      <h1 className="sr-only">
        The Receipt She Never Got — a thank you, for my sister
      </h1>
      <p aria-live="polite" className="sr-only">
        {ANNOUNCEMENT[act]}
      </p>

      <AnimatePresence>
        {act === 'opening' && (
          <OpeningAct
            key={`opening-${run}`}
            reduced={reduced}
            onComplete={advance}
          />
        )}

        {/*
          Ordered deliberately: the letter sits underneath the receipt so the
          burn reveals it, rather than covering it.
        */}
        {showLetter && (
          <LetterAct
            key={`letter-${run}`}
            reduced={reduced}
            onComplete={toCredits}
          />
        )}

        {act === 'receipt' && (
          <ReceiptAct
            key={`receipt-${run}`}
            reduced={reduced}
            onLetterCue={cueLetter}
            onComplete={toLetter}
          />
        )}

        {act === 'credits' && (
          <CreditsAct
            key={`credits-${run}`}
            reduced={reduced}
            onComplete={advance}
          />
        )}

        {act === 'final' && (
          <FinalAct key={`final-${run}`} reduced={reduced} onFold={toFold} />
        )}

        {act === 'fold' && <FoldAct key={`fold-${run}`} reduced={reduced} />}
      </AnimatePresence>

      {/* The opening and the receipt run on their own clock, so those are the
          only two acts that need an escape hatch. */}
      {(act === 'opening' || act === 'receipt') && (
        <SkipHint
          key={`skip-${act}-${run}`}
          onSkip={advance}
          after={act === 'opening' ? 4 : 8}
        />
      )}

      {/* Offered only at the very end, and quietly. */}
      {act === 'fold' && <ReplayHint onReplay={replay} />}

      <AudioToggle />
      <Atmosphere />

      {/* Fade up from black on first paint. */}
      <motion.div
        aria-hidden
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0 z-[70] bg-ink-bg"
      />
    </main>
  );
}

function ReplayHint({ onReplay }: { onReplay: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onReplay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2.5, delay: 20 }}
      className="fixed bottom-7 left-1/2 z-[60] -translate-x-1/2 rounded-full px-4 py-2 font-sans text-[9.5px] uppercase tracking-widest2 text-ink-secondary/60 transition-colors duration-500 hover:text-ink-secondary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
    >
      Watch again
    </motion.button>
  );
}

export default function Experience() {
  return (
    <AudioProvider>
      <Stage />
    </AudioProvider>
  );
}

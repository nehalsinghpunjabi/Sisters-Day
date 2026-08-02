'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FOLD, LETTER } from '@/lib/content';
import { EASE_OUT, REST } from '@/lib/motion';
import DustField from '@/components/atmosphere/DustField';

type Props = {
  reduced: boolean;
};

/**
 * When each beat lands, in seconds. The gaps are as considered as the moves:
 * a letter is not folded briskly.
 */
const STEP_AT = [
  0.4, // 1 · the letter is there
  2.2, // 2 · lower third folds up
  3.7, // 3 · upper third folds down
  5.2, // 4 · the envelope arrives behind it
  6.1, // 5 · it goes in
  7.9, // 6 · the flap comes down
  9.4, // 7 · the wax
  11.8, // 8 · to black
  11.8 + REST.beforeClosingLine, // 9 · the last line
] as const;

const PAPER = 'linear-gradient(158deg, #F6F1E6 0%, #EDE5D6 62%, #E4DACA 100%)';

/**
 * One third of the letter.
 *
 * The content is drawn full-size inside a clipped window and offset upward,
 * so all three panels show their own slice of the same page and stay in
 * register when they fold.
 */
function Panel({
  index,
  children,
  rotate,
  origin,
  duration,
}: {
  index: number;
  children: React.ReactNode;
  rotate: number;
  origin: string;
  duration: number;
}) {
  const folded = Math.abs(rotate) > 1;

  return (
    <motion.div
      animate={{ rotateX: rotate }}
      transition={{ duration, ease: EASE_OUT }}
      style={{
        transformOrigin: origin,
        // The upper third folds down last, so it has to land on top of the
        // other two. The lower third lands on the middle.
        zIndex: index === 0 ? 3 : index === 2 ? 2 : 1,
      }}
      className="relative h-1/3 w-full overflow-hidden"
    >
      <div
        className="absolute inset-x-0 h-[300%]"
        style={{ top: `-${index * 100}%`, background: PAPER }}
      >
        {children}
      </div>

      {/*
        The reverse of the paper, revealed as the panel passes edge-on.
        Cheaper and steadier than a real backface, and it reads the same.
      */}
      <motion.div
        aria-hidden
        animate={{ opacity: folded ? 1 : 0 }}
        transition={{ duration: duration * 0.5, delay: duration * 0.42 }}
        className="absolute inset-0"
        style={{ background: PAPER }}
      >
        <div className="paper-fibre absolute inset-0 opacity-[0.09] mix-blend-multiply" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(90,74,52,0.16),transparent_45%)]" />
      </motion.div>

      {/* The crease catches the light along its length. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(120,100,70,0.35),transparent)]"
      />
    </motion.div>
  );
}

export default function FoldAct({ reduced }: Props) {
  const [step, setStep] = useState(reduced ? 8 : 0);

  useEffect(() => {
    if (reduced) {
      const id = window.setTimeout(() => setStep(9), 1200);
      return () => window.clearTimeout(id);
    }

    const timers = STEP_AT.map((at, i) =>
      window.setTimeout(() => setStep(i + 1), at * 1000)
    );
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  const inserted = step >= 5;
  const sealed = step >= 7;
  const black = step >= 8;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0.5 : 2 }}
      className="stage-layer overflow-hidden bg-ink-bg px-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(46%_40%_at_50%_44%,rgba(255,226,192,0.06),transparent_72%)]"
      />
      {!reduced && <DustField density={0.4} />}

      {/* The desk, and everything on it, dimming away to nothing. */}
      <motion.div
        animate={{ opacity: black ? 0 : 1 }}
        transition={{ duration: reduced ? 0.4 : 2.4, ease: EASE_OUT }}
        className="relative flex h-full w-full items-center justify-center"
        style={{ perspective: '1500px' }}
      >
        {/*
          The column is sized to the envelope — the widest thing in it — so
          the absolutely positioned envelope layers can centre on `inset-x-0`.
          Sized to the letter instead, they'd be wider than their containing
          block and `mx-auto` would collapse to zero rather than going
          negative, pushing the envelope off-centre.
        */}
        <div className="relative flex w-[min(80vw,300px)] flex-col items-center">
          {/* The letter. */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: step >= 1 ? 1 : 0,
              y: inserted ? 118 : 0,
              scale: inserted ? 0.82 : 1,
            }}
            transition={{
              duration: inserted ? 1.7 : 1.3,
              ease: EASE_OUT,
            }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative z-20 h-[min(46vh,332px)] w-[min(74vw,268px)] drop-shadow-[0_18px_26px_rgba(0,0,0,0.5)]"
          >
            {[0, 1, 2].map((i) => (
              <Panel
                key={i}
                index={i}
                // Lower third up first, then the upper third down over it.
                rotate={
                  i === 2 && step >= 2
                    ? -172
                    : i === 0 && step >= 3
                      ? 172
                      : 0
                }
                origin={i === 2 ? 'center top' : 'center bottom'}
                duration={1.4}
              >
                <LetterFace />
              </Panel>
            ))}
          </motion.div>

          {/*
            The envelope is built as two separate layers with the letter
            sandwiched between them, because that is physically what an
            envelope is: the letter goes in front of the back wall and behind
            the front one. A single wrapper can't express that — the letter
            would float over the whole thing.
          */}

          {/*
            Centred with `inset-x-0 mx-auto`, not a translate utility: these
            animate `y`, so Framer owns the transform property outright and
            any Tailwind translate class on them would be silently dropped.
          */}

          {/* Back wall, behind the letter. */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: step >= 4 ? 1 : 0, y: step >= 4 ? 0 : 26 }}
            transition={{ duration: 1.4, ease: EASE_OUT }}
            className="absolute inset-x-0 top-1/2 z-10 h-[min(27dvh,196px)]"
          >
            <div
              className="absolute inset-0 rounded-[3px]"
              style={{ background: 'linear-gradient(160deg,#E7DCC9,#D9CDB6)' }}
            />
          </motion.div>

          {/* Front wall, flap and seal — all in front of the letter. */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: step >= 4 ? 1 : 0, y: step >= 4 ? 0 : 26 }}
            transition={{ duration: 1.4, ease: EASE_OUT }}
            style={{ perspective: '900px' }}
            className="pointer-events-none absolute inset-x-0 top-1/2 z-30 h-[min(27dvh,196px)]"
          >
            <div
              className="absolute inset-0 z-30 rounded-[3px] shadow-[0_16px_30px_rgba(0,0,0,0.45)]"
              style={{ background: 'linear-gradient(160deg,#EFE6D5,#DED2BB)' }}
            >
              <div className="paper-fibre absolute inset-0 opacity-[0.08] mix-blend-multiply" />
              {/* The seams of the side flaps behind the front. */}
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom_right,transparent_49.6%,rgba(150,130,98,0.28)_49.9%,transparent_50.2%)]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom_left,transparent_49.6%,rgba(150,130,98,0.28)_49.9%,transparent_50.2%)]" />
              <div className="absolute inset-0 rounded-[3px] bg-[radial-gradient(70%_50%_at_30%_6%,rgba(255,248,232,0.5),transparent_62%)]" />
            </div>

            {/* The flap, hinged along the top edge. */}
            <motion.div
              animate={{ rotateX: step >= 6 ? 0 : -168 }}
              transition={{ duration: 1.6, ease: EASE_OUT }}
              style={{
                transformOrigin: 'center top',
                transformStyle: 'preserve-3d',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
              className="absolute inset-x-0 top-0 z-40 h-[62%]"
            >
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(180deg,#F1E8D8,#DFD3BC)' }}
              />
              <div className="paper-fibre absolute inset-0 opacity-[0.08] mix-blend-multiply" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,238,0.4),rgba(120,100,70,0.14))]" />
            </motion.div>

            {/* Wax, pressed where the flap meets the front. */}
            <motion.div
              initial={false}
              // Centring lives in the animation, for the same reason.
              animate={
                sealed
                  ? { opacity: 1, scale: 1, rotate: -6, x: '-50%', y: '-50%' }
                  : { opacity: 0, scale: 0.3, rotate: -22, x: '-50%', y: '-50%' }
              }
              transition={{
                type: 'spring',
                stiffness: 220,
                damping: 14,
                mass: 0.7,
              }}
              className="absolute left-1/2 top-[62%] z-50 h-[46px] w-[46px]"
            >
              <WaxSeal />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* And the only thing left. */}
      <motion.p
        initial={{ opacity: 0, filter: 'blur(10px)' }}
        animate={
          step >= 9
            ? { opacity: 1, filter: 'blur(0px)' }
            : { opacity: 0, filter: 'blur(10px)' }
        }
        transition={{ duration: reduced ? 0.6 : 3.2, ease: EASE_OUT }}
        className="text-balance absolute inset-x-6 top-1/2 z-40 mx-auto max-w-2xl -translate-y-1/2 text-center font-display text-[clamp(1.35rem,4.6vw,2.4rem)] leading-[1.45] text-ink-primary"
      >
        {FOLD.closing}
      </motion.p>
    </motion.div>
  );
}

/** Just enough of the letter to be recognisably the one you just read. */
function LetterFace() {
  return (
    <div className="relative h-full w-full px-7 py-8">
      <div className="paper-fibre absolute inset-0 opacity-[0.07] mix-blend-multiply" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_40%_at_28%_6%,rgba(255,252,244,0.7),transparent_62%)]" />

      <div className="relative font-hand text-paper-ink">
        <p className="text-[15px] text-[#7a4a4a]">{LETTER.salutation}</p>
        <div className="mt-4 space-y-2.5">
          {LETTER.paragraphs.slice(0, 5).map((line) => (
            <p key={line} className="text-[11.5px] leading-[1.5] opacity-80">
              {line}
            </p>
          ))}
        </div>
        <p className="mt-5 text-right text-[13px] text-[#7a4a4a]">
          {LETTER.signature}
        </p>
      </div>
    </div>
  );
}

/** A dome of wax with an initial pressed into it. */
function WaxSeal() {
  return (
    <div
      aria-hidden
      className="relative h-full w-full rounded-full"
      style={{
        // Uneven rim, the way wax spreads when it's pressed.
        borderRadius: '48% 52% 51% 49% / 50% 48% 52% 50%',
        background:
          'radial-gradient(60% 55% at 34% 28%, #C98B6E 0%, #A8543F 38%, #7E3427 72%, #5E2119 100%)',
        boxShadow:
          '0 3px 7px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,200,170,0.45), inset 0 -3px 6px rgba(0,0,0,0.42)',
      }}
    >
      <div
        className="absolute inset-[3px] rounded-full opacity-60"
        style={{
          borderRadius: '50% 49% 52% 48% / 48% 52% 49% 51%',
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.22)',
        }}
      />
      <span
        className="absolute inset-0 flex items-center justify-center font-display text-[19px] leading-none text-[#4E1B14]"
        style={{ textShadow: '0 1px 0.5px rgba(255,190,160,0.4)' }}
      >
        {FOLD.monogram}
      </span>
    </div>
  );
}

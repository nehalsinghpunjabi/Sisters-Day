'use client';

import { Fragment, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { LETTER } from '@/lib/content';
import { DUR, EASE_OUT, REST } from '@/lib/motion';
import { writeOut } from '@/lib/handwriting';
import { useEventCallback } from '@/lib/useStage';
import { useLenis } from '@/lib/useLenis';
import DustField from '@/components/atmosphere/DustField';

type Props = {
  onComplete: () => void;
  reduced: boolean;
};

/**
 * A line, written rather than typed.
 *
 * Each word carries its own delay, baseline offset, rotation and pen pressure
 * from `writeOut`. The paragraph is one flow of inline spans, so it still
 * wraps, selects and reads to a screen reader as ordinary text.
 */
function Handwritten({
  text,
  className,
  delay = 0,
  reduced,
  tilt = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
  reduced: boolean;
  /** Degrees of rotation, to keep the block from looking typeset. */
  tilt?: number;
}) {
  const strokes = useMemo(() => writeOut(text), [text]);

  if (reduced) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className={className}
      >
        {text}
      </motion.p>
    );
  }

  return (
    <motion.p
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
      style={{ rotate: tilt }}
      className={className}
    >
      {strokes.map((stroke, i) => (
        // The space is a real text node outside the span, so the paragraph
        // still reads, selects and copies as ordinary prose. The margin only
        // adds the unevenness on top of it.
        <Fragment key={`${stroke.word}-${i}`}>
        <motion.span
          // Opacity and transform only. A blur here would be prettier by a
          // hair and would put a filter layer on every one of ~200 words —
          // the one thing guaranteed to drop frames on a phone.
          variants={{
            hidden: { opacity: 0, y: stroke.dy + 7 },
            visible: {
              opacity: stroke.opacity,
              y: stroke.dy,
              transition: {
                duration: 0.5,
                delay: delay + stroke.delay,
                ease: EASE_OUT,
              },
            },
          }}
          style={{
            fontWeight: stroke.weight,
            rotate: stroke.rotate,
            marginRight: `${stroke.gap}em`,
            // Heavier strokes bleed very slightly into the paper.
            textShadow: stroke.heavy
              ? '0 0 0.7px currentColor, 0 0 18px rgba(250,250,250,0.1)'
              : undefined,
          }}
          className="inline-block"
        >
          {stroke.word}
        </motion.span>{' '}
        </Fragment>
      ))}
    </motion.p>
  );
}

/**
 * What the receipt was standing in front of the whole time.
 *
 * Read at the visitor's own pace: lines write themselves as they scroll into
 * view, and the invitation to continue only appears once the letter is done
 * and has been allowed to sit for a moment.
 */
export default function LetterAct({
  onComplete: onCompleteProp,
  reduced,
}: Props) {
  const onComplete = useEventCallback(onCompleteProp);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(false);

  useLenis({ wrapper: wrapperRef, content: contentRef, enabled: !reduced });

  // A faint tilt per line, so the block never looks typeset.
  const tilt = (i: number) => ((i % 5) - 2) * 0.16;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.6 } }}
      transition={{ duration: reduced ? 0.6 : DUR.letterFade, ease: EASE_OUT }}
      className="stage-layer"
    >
      {/* The same desk, dimmed right down — we're closer to it now. */}
      <div aria-hidden className="absolute inset-0">
        <div className="desk-wood absolute inset-0 opacity-70" />
        <div className="absolute inset-0 bg-ink-bg/72" />
        <div className="absolute inset-0 bg-[radial-gradient(58%_46%_at_50%_42%,rgba(255,224,190,0.07),transparent_72%)]" />
      </div>

      <DustField density={0.5} />

      <div
        ref={wrapperRef}
        className="quiet-scroll relative z-10 h-full w-full overflow-y-auto overscroll-contain"
      >
        <div
          ref={contentRef}
          // dvh, so the leading and trailing space don't jump when iOS
          // Safari's toolbars slide away mid-read.
          className="mx-auto max-w-2xl px-7 pb-[30dvh] pt-[24dvh] sm:px-10"
        >
          <Handwritten
            reduced={reduced}
            text={LETTER.salutation}
            delay={reduced ? 0 : 1.1}
            className="font-hand text-[clamp(2rem,7vw,3.1rem)] leading-[1.35] text-accent [text-shadow:0_0_26px_rgba(244,194,194,0.18)]"
          />

          <div className="mt-12 space-y-9 sm:mt-16 sm:space-y-11">
            {LETTER.paragraphs.map((line, i) => (
              <Handwritten
                key={line}
                reduced={reduced}
                text={line}
                tilt={tilt(i)}
                className="font-hand text-[clamp(1.45rem,5vw,2.15rem)] leading-[1.62] text-ink-primary"
              />
            ))}
          </div>

          <div className="mt-16 space-y-4 sm:mt-20">
            {LETTER.closing.map((line) => (
              <Handwritten
                key={line}
                reduced={reduced}
                text={line}
                className="font-hand text-[clamp(1.6rem,5.6vw,2.4rem)] leading-[1.5] text-gold [text-shadow:0_0_28px_rgba(230,199,139,0.2)]"
              />
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 1.6, delay: 0.5, ease: EASE_OUT }}
            onViewportEnter={() =>
              window.setTimeout(
                () => setFinished(true),
                (reduced ? 0.4 : REST.afterLetter) * 1000
              )
            }
            className="mt-14 text-right font-hand text-[clamp(1.5rem,5vw,2.2rem)] text-accent sm:mt-20"
          >
            {LETTER.signature}
          </motion.p>
        </div>
      </div>

      {/*
        Only offered once there is nothing left to read. Kept focusable while
        hidden — pointer-events are off, but Tab still reaches it, and focus
        brings it back into view.
      */}
      <motion.button
        type="button"
        onClick={onComplete}
        initial={false}
        // `x` is animated here rather than set with a translate class,
        // because animating `y` hands the whole transform to Framer.
        animate={{
          opacity: finished ? 1 : 0,
          x: '-50%',
          y: finished ? 0 : 10,
          pointerEvents: finished ? 'auto' : 'none',
        }}
        transition={{ duration: 1.4, ease: EASE_OUT }}
        className="control pin-bottom group absolute left-1/2 z-20 flex-col gap-2 px-6 py-2 text-ink-secondary transition-colors hover:text-ink-primary focus-visible:opacity-100"
      >
        <span className="font-sans text-[10px] uppercase tracking-widest2">
          Continue
        </span>
        <ChevronDown
          className="h-4 w-4 animate-breathe transition-transform group-hover:translate-y-0.5"
          strokeWidth={1.25}
        />
      </motion.button>
    </motion.div>
  );
}

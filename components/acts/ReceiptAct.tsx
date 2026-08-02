'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { DUR, EASE_OUT, REST } from '@/lib/motion';
import { BURN_ORIGIN, PAPER_SKEW, RECEIPT_CLIP } from '@/lib/paper';
import { useEventCallback, useIsCompact } from '@/lib/useStage';
import { useFlicker } from '@/lib/useFlicker';
import { useAudio } from '@/components/audio/AudioProvider';
import DustField from '@/components/atmosphere/DustField';
import AshField from '@/components/atmosphere/AshField';
import Receipt, { PRINT } from '@/components/receipt/Receipt';
import BurnDefs from '@/components/receipt/BurnDefs';

type Props = {
  /** Fired partway through the burn, so the letter can surface underneath. */
  onLetterCue: () => void;
  onComplete: () => void;
  reduced: boolean;
};

/**
 * The main scene: a receipt on a dark desk under a warm lamp, printing itself
 * line by line, resting there a while, then catching at one corner and going.
 */
export default function ReceiptAct({
  onLetterCue: onLetterCueProp,
  onComplete: onCompleteProp,
  reduced,
}: Props) {
  // The whole act is scheduled in one effect; these must not change identity.
  const onLetterCue = useEventCallback(onLetterCueProp);
  const onComplete = useEventCallback(onCompleteProp);

  const rawId = useId();
  // useId emits colons, which are not valid in CSS url(#…) references.
  const burnId = `burn-${rawId.replace(/[:]/g, '')}`;

  const paperRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [burning, setBurning] = useState(false);

  const { crackle } = useAudio();
  const compact = useIsCompact();
  const progress = useMotionValue(0);
  const flicker = useFlicker(burning && !reduced);

  /**
   * A real receipt is taller than most screens. Rather than truncating it —
   * every line matters — the whole thing is scaled to fit, so the same
   * composition holds from a phone to a monitor.
   */
  const [fit, setFit] = useState(1);
  /** The paper's own layout box, which the burn mask is defined against. */
  const [box, setBox] = useState({ width: 0, height: 0 });
  /**
   * Exposed so the burn can re-measure immediately before it starts. The mask
   * is defined in the paper's pixel space, so a stale box would mask out most
   * of the receipt — silently, and only at the one moment it matters.
   */
  const measureRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;

    const measure = () => {
      // offsetWidth/Height are the unscaled layout box, unaffected by the
      // fit transform, so this never compounds and matches the mask's space.
      const width = paper.offsetWidth;
      const natural = paper.offsetHeight;
      if (!natural || !width) return;

      setBox((prev) =>
        prev.width === width && prev.height === natural
          ? prev
          : { width, height: natural }
      );

      // Phones have less to spare, and less need of it — the controls sit in
      // the corners rather than around the paper.
      const reserve = window.innerWidth < 640 ? 56 : 104;
      const available = window.innerHeight - reserve;
      setFit(Math.max(0.6, Math.min(1, available / natural)));
    };

    measureRef.current = measure;
    measure();

    // Watches the paper itself, so a late webfont swap re-fits it too.
    const observer = new ResizeObserver(measure);
    observer.observe(paper);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    // iOS Safari resizes the visual viewport as its toolbars slide away
    // without always firing a window resize.
    window.visualViewport?.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, []);

  // Mirror the burn into a plain ref so the particle canvas can read it
  // without subscribing to React state.
  useMotionValueEvent(progress, 'change', (v) => {
    progressRef.current = v;
  });

  const printedAt = reduced ? 1.2 : PRINT.printed;
  const holdAfterPrint = reduced ? 1.4 : REST.beforeBurn;
  const burnDuration = reduced ? 1.6 : DUR.burn;
  const restAfterBurn = reduced ? 0.6 : REST.afterBurn;

  useEffect(() => {
    const timers: number[] = [];
    const startBurnAt = printedAt + holdAfterPrint;

    timers.push(
      window.setTimeout(() => {
        // Re-measure first: the mask is about to be applied, and it has to
        // agree with the paper's box exactly.
        measureRef.current();
        setBurning(true);
        crackle(burnDuration);

        animate(progress, 1, {
          duration: burnDuration,
          // Slow to catch, then it runs. Paper does this.
          ease: [0.55, 0.02, 0.35, 1],
        });
      }, startBurnAt * 1000)
    );

    timers.push(
      window.setTimeout(
        () => onLetterCue(),
        (startBurnAt + burnDuration * DUR.letterCueAt) * 1000
      )
    );

    // The ash is still drifting when the burn ends. Let it.
    timers.push(
      window.setTimeout(
        () => onComplete(),
        (startBurnAt + burnDuration + restAfterBurn) * 1000
      )
    );

    return () => timers.forEach(window.clearTimeout);
  }, [
    burnDuration,
    crackle,
    holdAfterPrint,
    onComplete,
    onLetterCue,
    printedAt,
    progress,
    restAfterBurn,
  ]);

  /*
   * The curl. Origin is the corner furthest from the fire, so the burning
   * corner is the one that lifts and rolls back — rotateX drops the bottom
   * edge away, rotateY takes the right edge with it.
   */
  const rotateX = useTransform(progress, [0, 1], [0, 30]);
  const rotateY = useTransform(progress, [0, 1], [0, -24]);
  const rotateZ = useTransform(progress, [0, 1], [PAPER_SKEW, PAPER_SKEW - 2.6]);
  const lift = useTransform(progress, [0, 1], [0, -34]);
  const shrink = useTransform(progress, [0, 1], [1, 0.94]);
  const scorch = useTransform(
    progress,
    [0, 1],
    [
      'drop-shadow(7px 26px 30px rgba(0,0,0,0.62)) sepia(0) brightness(1)',
      'drop-shadow(4px 10px 20px rgba(0,0,0,0.5)) sepia(0.3) brightness(0.9)',
    ]
  );

  // Nothing glows before the first spark, and nothing is left at the end.
  const emberEnvelope = useTransform(progress, [0, 0.03, 0.9, 1], [0, 1, 1, 0]);
  const emberOpacity = useTransform(
    [emberEnvelope, flicker] as const,
    ([envelope, heat]: number[]) => envelope * (0.72 + heat * 0.46)
  );
  const shadowOpacity = useTransform(progress, [0, 0.85], [1, 0]);
  // The desk dissolves mid-burn so the letter waiting underneath can surface
  // while the paper is still coming apart.
  const deskOpacity = useTransform(progress, [0.32, 0.92], [1, 0]);
  /**
   * The safety net.
   *
   * When the mask paints, most of the paper is already gone by the time this
   * starts and it just reads as the remnant charring. When it doesn't — some
   * browser that can't resolve an SVG mask reference — the receipt still
   * curls, scorches and fades away over the back half of the burn rather than
   * sitting there intact or vanishing in one frame.
   */
  const paperOpacity = useTransform(progress, [0.55, 0.85, 1], [1, 0.72, 0]);

  // Firelight thrown back onto the desk from the burning corner.
  const glowEnvelope = useTransform(progress, [0, 0.06, 0.72, 1], [0, 1, 0.9, 0]);
  const glowOpacity = useTransform(
    [glowEnvelope, flicker] as const,
    ([envelope, heat]: number[]) => envelope * (0.55 + heat * 0.45)
  );
  const glowScale = useTransform(progress, [0, 1], [0.7, 1.5]);

  /**
   * The ember layers are solid warm gradients that only become a rim because
   * the mask cuts them down. Without a sized mask they'd paint as a plain
   * orange rectangle, so they don't render at all until it exists.
   */
  const masksReady = box.width > 0 && box.height > 0;

  const emberMask = {
    WebkitMaskImage: `url(#${burnId}-mask-ember)`,
    maskImage: `url(#${burnId}-mask-ember)`,
    clipPath: RECEIPT_CLIP,
  } as const;

  return (
    <motion.div
      exit={{ opacity: 0, transition: { duration: 1.4 } }}
      className="stage-layer overflow-hidden"
    >
      <BurnDefs
        id={burnId}
        progress={progress}
        flicker={flicker}
        width={box.width}
        height={box.height}
      />

      {/* Desk, revealed with a very slow push-in. */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: reduced ? 1 : 1.07 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: reduced ? 0.5 : DUR.deskReveal,
          ease: EASE_OUT,
        }}
        className="absolute inset-0"
      >
        <motion.div style={{ opacity: deskOpacity }} className="absolute inset-0">
          <div className="desk-wood absolute inset-0" />
          <div className="desk-light absolute inset-0" />
        </motion.div>
      </motion.div>

      <DustField density={0.7} />

      {/* The pool of shadow the receipt casts on the wood. */}
      <motion.div
        aria-hidden
        style={{ opacity: shadowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[62dvh] w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.55),transparent_70%)] blur-2xl"
      />

      <div
        className="relative flex h-full w-full items-center justify-center px-4"
        style={{ perspective: '1400px' }}
      >
        <motion.div
          initial={{ opacity: 0, y: reduced ? 0 : 46, scale: fit * 0.97 }}
          animate={{ opacity: 1, y: 0, scale: fit }}
          transition={{
            duration: reduced ? 0.5 : DUR.receiptRise,
            delay: reduced ? 0 : 0.6,
            ease: EASE_OUT,
          }}
          className="will-change-transform-opacity"
        >
          {/* Separate wrapper so the idle float doesn't fight the curl. */}
          <div className={reduced ? '' : 'animate-float'}>
            <div className="relative w-fit">
              {/*
                Firelight on the wood. Anchored to the burning corner, sitting
                behind the paper, breathing with the same flicker as the rim.
              */}
              <motion.div
                aria-hidden
                // The centring offsets are part of the animated transform:
                // this scales, so a Tailwind translate class here would be
                // overwritten by Framer and the glow would sit well off the
                // corner it belongs to.
                style={{
                  opacity: glowOpacity,
                  scale: glowScale,
                  x: '-50%',
                  y: '-50%',
                  left: `${BURN_ORIGIN.x * 100}%`,
                  top: `${BURN_ORIGIN.y * 100}%`,
                }}
                className="pointer-events-none absolute -z-10 h-[620px] w-[620px] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(255,150,60,0.42)_0%,rgba(255,120,40,0.16)_38%,transparent_70%)] blur-xl"
              />

              <motion.div
                style={{
                  rotateX,
                  rotateY,
                  rotateZ,
                  y: lift,
                  scale: shrink,
                  filter: scorch,
                  transformOrigin: '8% 6%',
                }}
                className="relative w-fit"
              >
                {masksReady && (
                  <>
                {/* Bloom: the ember rim, blurred outward. */}
                <motion.div
                  aria-hidden
                  style={{ opacity: emberOpacity }}
                  className="pointer-events-none absolute inset-0 z-0 blur-[20px]"
                >
                  <div style={emberMask} className="absolute inset-0">
                    <div className="absolute inset-0 bg-[linear-gradient(0deg,#ff6a00_0%,#ff9d3c_45%,#ffd9a0_100%)]" />
                  </div>
                </motion.div>

                {/* The rim itself: whatever survives past the paper's edge. */}
                <motion.div
                  aria-hidden
                  style={{ opacity: emberOpacity }}
                  className="pointer-events-none absolute inset-0 z-[1]"
                >
                  <div style={emberMask} className="absolute inset-0">
                    <div className="absolute inset-0 bg-[linear-gradient(0deg,#ff7a1a_0%,#ffab52_50%,#ffe4bb_100%)]" />
                  </div>
                </motion.div>
                  </>
                )}

                <motion.div
                  style={{ opacity: paperOpacity }}
                  className="relative z-[2]"
                >
                  <Receipt
                    ref={paperRef}
                    reduced={reduced}
                    // Never reference a mask that hasn't been sized yet —
                    // an unmasked receipt is recoverable, a wrongly masked
                    // one is not.
                    maskId={
                      burning && box.width > 0
                        ? `${burnId}-mask-paper`
                        : undefined
                    }
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      <AshField
        sourceRef={paperRef}
        progressRef={progressRef}
        active={burning}
        compact={compact}
      />
    </motion.div>
  );
}

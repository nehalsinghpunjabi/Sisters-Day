'use client';

import { forwardRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { RECEIPT } from '@/lib/content';
import { EASE_OUT } from '@/lib/motion';
import { barcodeBars, RECEIPT_CLIP } from '@/lib/paper';
import { between, randomFor } from '@/lib/random';
import ReceiptLine from './ReceiptLine';
import { PaperOverlay, PaperUnderlay } from './PaperTexture';

/**
 * When each element of the receipt prints, in seconds from the act's start.
 * The whole pace of the scene is tuned from this one object.
 */
export const PRINT = {
  merchant: 0.9,
  tagline: 1.35,
  rule1: 1.7,
  meta: 2.0,
  metaStep: 0.26,
  rule2: 3.2,
  columns: 3.4,
  items: 3.8,
  itemStep: 0.4,
  rule3: 7.0,
  totals: 7.3,
  totalsStep: 0.3,
  total: 8.4,
  status: 9.8,
  footer: 10.9,
  barcode: 11.4,
  /** Everything is on the paper; the scene can breathe now. */
  printed: 12.2,
} as const;

type Props = {
  /** Applied once the burn begins; before that the paper is untouched. */
  maskId?: string;
  reduced?: boolean;
};

const Rule = ({ delay }: { delay: number }) => (
  <motion.div
    aria-hidden
    initial={{ opacity: 0, scaleX: 0.7 }}
    animate={{ opacity: 1, scaleX: 1 }}
    transition={{ duration: 0.9, delay, ease: EASE_OUT }}
    className="my-3 h-px w-full origin-left bg-[repeating-linear-gradient(90deg,rgba(42,38,34,0.5)_0_4px,transparent_4px_8px)]"
  />
);

const Receipt = forwardRef<HTMLDivElement, Props>(function Receipt(
  { maskId, reduced = false },
  ref
) {
  const bars = useMemo(() => {
    const rng = randomFor('barcode');
    return barcodeBars(RECEIPT.barcodeCaption).map((width) => ({
      width,
      // Bars nearest the weak edge of the head come out lighter.
      ink: between(rng, 0.62, 0.92),
    }));
  }, []);

  // Reduced motion collapses the whole print sequence into a single fade.
  const at = (t: number) => (reduced ? 0 : t);

  const maskStyle = maskId
    ? {
        WebkitMaskImage: `url(#${maskId})`,
        maskImage: `url(#${maskId})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      }
    : undefined;

  return (
    <div
      ref={ref}
      style={{ clipPath: RECEIPT_CLIP, ...maskStyle }}
      className="thermal-paper relative w-[min(88vw,368px)] px-5 py-5 font-receipt text-[11px] leading-[1.6] text-paper-ink sm:px-7 sm:py-7 sm:text-[12.5px] sm:leading-[1.65]"
    >
      <PaperUnderlay />

      <div className="relative z-10">
      <header className="text-center">
        <motion.h2
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: at(PRINT.merchant), ease: EASE_OUT }}
          className="text-[12px] font-bold uppercase tracking-widest2 sm:text-[13.5px]"
        >
          {RECEIPT.merchant}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: at(PRINT.tagline) }}
          className="mt-1.5 text-[9.5px] uppercase tracking-widest text-paper-faint sm:text-[10.5px]"
        >
          {RECEIPT.tagline}
        </motion.p>
      </header>

      <Rule delay={at(PRINT.rule1)} />

      <div className="space-y-0.5">
        {RECEIPT.meta.map((row, i) => (
          <ReceiptLine
            key={row.label}
            label={row.label}
            value={row.value}
            delay={at(PRINT.meta + i * PRINT.metaStep)}
          />
        ))}
      </div>

      <Rule delay={at(PRINT.rule2)} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: at(PRINT.columns) }}
        className="flex justify-between text-[9.5px] uppercase tracking-widest text-paper-faint sm:text-[10.5px]"
      >
        <span>Item</span>
        <span>Amount</span>
      </motion.div>

      <div className="mt-2.5 space-y-1">
        {RECEIPT.items.map((item, i) => (
          <ReceiptLine
            key={item.label}
            label={item.label}
            value={item.value}
            delay={at(PRINT.items + i * PRINT.itemStep)}
          />
        ))}
      </div>

      <Rule delay={at(PRINT.rule3)} />

      <div className="space-y-0.5 text-paper-faint">
        {RECEIPT.totals.map((row, i) => (
          <ReceiptLine
            key={row.label}
            label={row.label}
            value={row.value}
            delay={at(PRINT.totals + i * PRINT.totalsStep)}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.3, delay: at(PRINT.total), ease: EASE_OUT }}
        className="mt-3.5 border-y-2 border-double border-paper-ink/70 py-2"
      >
        <ReceiptLine
          label={RECEIPT.total.label}
          value={RECEIPT.total.value}
          delay={at(PRINT.total + 0.15)}
          emphasis="strong"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, delay: at(PRINT.status), ease: EASE_OUT }}
        className="mt-4 text-center"
      >
        <p className="text-[9.5px] uppercase tracking-widest3 text-paper-faint">
          {RECEIPT.status.label}
        </p>
        {/* The one line the whole receipt exists to deliver. */}
        <p className="mt-2 text-[15px] font-bold uppercase tracking-widest2 text-paper-ink sm:text-[17px]">
          {RECEIPT.status.value}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, delay: at(PRINT.footer) }}
        className="mt-5 space-y-1 text-center text-[9.5px] uppercase tracking-widest text-paper-faint sm:text-[10px]"
      >
        {RECEIPT.footer.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: at(PRINT.barcode) }}
        className="mt-4 flex flex-col items-center gap-1.5"
      >
        <div aria-hidden className="flex h-7 items-end gap-[2px]">
          {bars.map((bar, i) => (
            <span
              key={i}
              style={{ width: `${bar.width}px`, opacity: bar.ink }}
              className="h-full bg-paper-ink"
            />
          ))}
        </div>
        <p className="text-[9px] tracking-widest text-paper-faint">
          {RECEIPT.barcodeCaption}
        </p>
      </motion.div>
      </div>

      <PaperOverlay />
    </div>
  );
});

export default Receipt;

'use client';

/**
 * The physical layers of the receipt, separated from its contents.
 *
 * Everything here is decorative, non-interactive, and — importantly — a child
 * of the paper element, so the burn mask consumes the texture along with the
 * ink instead of leaving a ghost behind.
 *
 * Split into what sits under the print and what sits over it, because that
 * ordering is most of what sells it: fibre is *in* the paper, a coffee ring
 * and a weak print patch are *on top of* what was printed.
 */

/** Fibre and the fall of the lamp. Sits beneath the ink. */
export function PaperUnderlay() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      <div className="paper-fibre absolute inset-0 opacity-[0.07] mix-blend-multiply" />
      <div className="absolute inset-0 bg-[radial-gradient(72%_42%_at_28%_6%,rgba(255,244,222,0.6),transparent_64%)] mix-blend-soft-light" />
    </div>
  );
}

/** Stains, weak print, and creases. Sits over the ink. */
export function PaperOverlay() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      {/*
        Set down here once, bottom-right, half off the edge of the paper.
        Kept faint enough that you notice it second, not first.
      */}
      <div className="coffee-ring absolute -bottom-11 -right-9 h-[124px] w-[124px] rotate-[8deg] opacity-[0.42] mix-blend-multiply" />

      {/*
        Two places where the print head ran weak. Paper-coloured, so they lift
        the ink rather than dirty it.
      */}
      <div className="absolute inset-x-0 top-[34%] h-16 bg-[radial-gradient(60%_100%_at_22%_50%,rgba(242,237,228,0.5),transparent_72%)]" />
      <div className="absolute inset-x-0 top-[68%] h-12 bg-[radial-gradient(50%_100%_at_78%_50%,rgba(242,237,228,0.42),transparent_70%)]" />

      {/* Folds, catching the light along one side and shadowed on the other. */}
      <div className="paper-creases absolute inset-0 opacity-[0.55]" />

      {/* The far corner sits deeper in shadow than the near one. */}
      <div className="absolute inset-0 bg-[linear-gradient(158deg,transparent_52%,rgba(74,62,46,0.13)_100%)] mix-blend-multiply" />
    </div>
  );
}

/**
 * The whole piece is paced from these numbers. Nothing here is fast on
 * purpose — every value is tuned so the experience breathes.
 * All durations are in seconds.
 */
export const DUR = {
  /** Opening act */
  bootBlack: 1.1,
  lineIn: 2.3,
  lineHold: 2.5,
  lineOut: 1.6,
  betweenLines: 1.4,

  /** Receipt act */
  deskReveal: 3.2,
  receiptRise: 2.4,
  itemStagger: 0.46,
  receiptHold: 3.6,

  /** Burn */
  burn: 9,
  /** Fraction of the burn after which the letter starts to surface. */
  letterCueAt: 0.36,

  /** Letter act */
  letterFade: 3.2,

  /** Credits */
  creditsClosingIn: 3,
  creditsWishIn: 2.8,

  /** Finale */
  finalFade: 3.4,

  /** Fold */
  foldStep: 1.5,
} as const;

/**
 * Silence.
 *
 * These are the pauses *between* moments, where nothing happens and nothing is
 * asked of anyone. They are as load-bearing as any animation here — the piece
 * stops working if you shorten them.
 */
export const REST = {
  /** Black, after the last opening line, before the desk appears. */
  afterOpening: 3,
  /** The receipt sitting finished on the desk, before it catches. */
  beforeBurn: DUR.receiptHold,
  /** Ash still drifting, before the letter is really readable. */
  afterBurn: 2.4,
  /** After the signature, before the way onward is offered. */
  afterLetter: 3,
  /** Black, after the credits roll, before the closing statement. */
  beforeCreditsClosing: 3.2,
  /** After the statement, before the wish. */
  beforeCreditsWish: 3.4,
  /** After the wish, before the finale. */
  afterCreditsWish: 3.6,
  /** After the last line of the finale, before the button appears. */
  beforeFoldAction: 2.8,
  /** Black, after the envelope is sealed, before the last line. */
  beforeClosingLine: 2.6,
} as const;

/** Apple-ish deceleration. Used for anything that arrives. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
/** Symmetric, for things that both arrive and leave. */
export const EASE_SOFT = [0.4, 0, 0.2, 1] as const;

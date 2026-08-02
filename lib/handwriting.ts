import { between, randomFor } from '@/lib/random';

export type Stroke = {
  word: string;
  /** Seconds after the line starts before this word appears. */
  delay: number;
  /** Baseline drift, in pixels. */
  dy: number;
  /** Degrees. */
  rotate: number;
  /** Pen pressure, expressed as font weight. */
  weight: number;
  /** Ink density. */
  opacity: number;
  /** Extra space after the word, in em. */
  gap: number;
  /** Whether the nib was pressed hard enough to bleed. */
  heavy: boolean;
};

const PAUSE_AFTER: Array<[RegExp, number]> = [
  [/[.!?]["'’)]?$/, 0.42],
  [/[;:]$/, 0.26],
  [/,$/, 0.2],
  [/—$/, 0.24],
];

/**
 * Turns a sentence into the motion of writing it.
 *
 * The things that make handwriting look handwritten are all small and all
 * specific: you slow down at full stops, your baseline wanders and then
 * corrects, you press hardest at the start of a phrase and lighten as your
 * hand tires through it, and the gaps between words are never equal.
 *
 * Everything is seeded from the text itself, so a given sentence is always
 * written the same way — no hydration mismatch, no reshuffling on re-render.
 */
export function writeOut(text: string, speed = 1): Stroke[] {
  const rng = randomFor(`hand:${text}`);
  const words = text.split(' ').filter(Boolean);

  let clock = 0;
  /** Slow random walk. The hand wanders off the line and pulls back. */
  let drift = between(rng, -0.8, 0.8);
  /** Falls through a phrase, resets at punctuation. */
  let pressure = 1;

  return words.map((word) => {
    const delay = clock;

    // Longer words take longer to write.
    const base = (0.1 + word.length * 0.031) * speed;
    let pause = 0;
    for (const [pattern, cost] of PAUSE_AFTER) {
      if (pattern.test(word)) {
        pause = cost * speed;
        break;
      }
    }
    // Every so often the pen just stops for a moment.
    const hesitation = rng() < 0.12 ? between(rng, 0.09, 0.24) * speed : 0;
    clock += base + pause + hesitation;

    drift += between(rng, -0.55, 0.55);
    // Pulled gently back toward the ruled line.
    drift *= 0.82;
    const dy = Math.max(-2.4, Math.min(2.4, drift));

    const heavy = pressure > 0.78;
    const weight = pressure > 0.8 ? 600 : pressure > 0.55 ? 500 : 400;
    const opacity = 0.74 + pressure * 0.26;

    // Reset the hand at the end of a phrase; otherwise keep tiring.
    pressure = pause > 0 ? 1 : Math.max(0.35, pressure - between(rng, 0.05, 0.16));

    return {
      word,
      delay,
      dy,
      // The wrist rotates a little as the baseline wanders.
      rotate: dy * 0.32 + between(rng, -0.5, 0.5),
      weight,
      opacity,
      // Added on top of the real space between words, not instead of it.
      gap: between(rng, 0.01, 0.17),
      heavy,
    };
  });
}

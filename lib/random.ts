/**
 * Seeded randomness.
 *
 * Every imperfection in this piece — crooked lines, faded ink, the wobble in
 * the handwriting — has to look random but be identical on the server and the
 * client, and identical between renders. So none of it uses Math.random.
 */

/** FNV-1a. Turns any string into a stable 32-bit seed. */
export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Mulberry32. Small, fast, good enough for visual jitter. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A generator seeded from text, so the same words always wobble the same way. */
export function randomFor(key: string): () => number {
  return seededRandom(hashString(key));
}

/** Maps the next value into a range. */
export function between(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

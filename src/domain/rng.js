/**
 * rng.js — the course's only source of randomness, and it is always seeded.
 *
 * Pure: mulberry32, a small deterministic generator. A retry of a quiz builds a
 * fresh generator from a new seed, so figures change but tests repeat exactly.
 */

/**
 * @typedef {Object} Rng
 * @property {() => number} next A number in [0, 1).
 * @property {(min: number, max: number) => number} int Integer, inclusive at
 *   both ends.
 * @property {(array: Array<*>) => *} pick One member of the array.
 * @property {(array: Array<*>) => Array<*>} shuffle A new shuffled array; the
 *   input is left unchanged.
 */

/**
 * Create a seeded random source (mulberry32).
 *
 * @param {number} seed Any integer; the same seed gives the same sequence.
 * @returns {Rng} The generator.
 */
export function rngCreate(seed) {
  let rngState = seed >>> 0;
  const next = () => {
    rngState = (rngState + 0x6d2b79f5) >>> 0;
    let t = rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    pick: (array) => array[int(0, array.length - 1)],
    shuffle: (array) => {
      const copy = array.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}
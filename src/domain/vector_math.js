/**
 * vector_math.js — small vector arithmetic for scenes and questions: dot
 * product, length, cosine similarity, nearest word, and value snapping.
 * Pure; runs under Node.
 */

/**
 * The dot product: multiply number by number, then add.
 *
 * @param {number[]} a A vector.
 * @param {number[]} b A vector of the same length.
 * @returns {number} a · b.
 */
export function vectorDot(a, b) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

/**
 * A vector's length: the square root of its numbers squared and added.
 *
 * @param {number[]} a A vector.
 * @returns {number} |a|.
 */
export function vectorLength(a) {
  return Math.sqrt(vectorDot(a, a));
}

/**
 * Cosine similarity; null when either vector has no length.
 *
 * @param {number[]} a A vector.
 * @param {number[]} b A vector.
 * @returns {number|null} a · b / (|a| |b|).
 */
export function vectorCosine(a, b) {
  const lengths = vectorLength(a) * vectorLength(b);
  return lengths === 0 ? null : vectorDot(a, b) / lengths;
}

/**
 * The words whose vectors are closest in direction to `v`, best first.
 *
 * @param {number[]} v The vector.
 * @param {Object<string, number[]>} table Word → vector.
 * @returns {{word: string, cosine: number}[]} Every word with a defined cosine, best first.
 */
export function vectorNearest(v, table) {
  return Object.entries(table)
    .map(([word, vector]) => ({ word, cosine: vectorCosine(v, vector) }))
    .filter((row) => row.cosine !== null)
    .sort((x, y) => y.cosine - x.cosine);
}

/**
 * Snap a value to a step inside a range, without floating-point dust.
 *
 * @param {number} value The raw value.
 * @param {number} min Lowest value.
 * @param {number} max Highest value.
 * @param {number} step Step size.
 * @returns {number} The snapped value.
 */
export function vectorSnap(value, min, max, step) {
  const snapped = Math.round((Math.min(max, Math.max(min, value)) - min) / step) * step + min;
  return Number(snapped.toFixed(6)) || 0;
}

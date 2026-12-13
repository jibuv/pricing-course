/**
 * reading_time.js — how long a caption stays on screen after its beat has run.
 *
 * Pure: no browser, no timers. The rule comes from section 5 of the engineering
 * brief — max(2.5 s, 0.4 s per word) — so a short line still has time to be
 * read and a long one is never cut off.
 */

const readingFloorMs = 2500;
const readingPerWordMs = 400;

/**
 * Count the words in a caption.
 *
 * @param {string} caption Caption text.
 * @returns {number} Number of whitespace-separated words; 0 when empty.
 */
export function captionWordCount(caption) {
  if (typeof caption !== "string") return 0;
  return caption.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * The reading time for one caption, in milliseconds.
 *
 * @param {string} caption Caption text.
 * @returns {number} At least 2500; 400 for every word beyond that floor.
 */
export function readingTimeMs(caption) {
  return Math.max(readingFloorMs, captionWordCount(caption) * readingPerWordMs);
}

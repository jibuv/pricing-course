/**
 * text_wrap.js — breaking a line of words to fit a width on the stage.
 *
 * Pure: the caller measures words with whatever font it draws in and passes a
 * measure function; this file only decides where the breaks fall. A word too
 * long for the width sits on a line of its own rather than being cut.
 */

/**
 * Break text into lines that each fit `maxWidth`.
 *
 * @param {string} text The words to set.
 * @param {number} maxWidth The width a line may take, in stage units.
 * @param {(text: string) => number} measure How wide a string is drawn.
 * @returns {string[]} The lines, in order; empty text gives no lines.
 */
export function textWrapLines(text, maxWidth, measure) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}
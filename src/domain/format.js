/**
 * format.js — shared number formatting for learner-facing text.
 *
 * Pure: thousands commas and rounding, so questions and scenes write figures
 * the same way. Money carries no currency symbol.
 */

/**
 * Round to a fixed number of decimal places, half away from zero for
 * positive values (Math.round semantics).
 *
 * @param {number} value The number to round.
 * @param {number} [places] Decimal places; defaults to 0.
 * @returns {number} The rounded number.
 */
export function formatRound(value, places = 0) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

/**
 * Write a whole number with thousands commas, e.g. `"1,200"` or `"−45,000"`.
 * The value is rounded to a whole number first. A negative figure carries the
 * true minus sign "−", never a hyphen, so every learner-facing figure agrees.
 *
 * @param {number} value The number to write.
 * @returns {string} The figure with commas, no currency symbol.
 */
export function formatThousands(value) {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "−" : "";
  return sign + String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * A number with a fixed count of decimals, a true minus sign and thousands
 * commas in its whole part: formatFixed(-0.4921, 3) is "−0.492".
 *
 * @param {number} value The number.
 * @param {number} places Decimals to show.
 * @returns {string} The formatted number.
 */
export function formatFixed(value, places) {
  const fixed = Math.abs(value).toFixed(places);
  const [whole, fraction] = fixed.split(".");
  const sign = value < 0 && Number(fixed) !== 0 ? "−" : "";
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return sign + grouped + (fraction ? `.${fraction}` : "");
}

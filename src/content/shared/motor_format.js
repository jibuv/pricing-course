/**
 * motor_format.js — number formatting every motor episode shares: euros,
 * thousands, fixed decimals and percentages, with a true minus sign.
 */

import { formatFixed } from "../../domain/format.js";

/**
 * A number with thousands separators and fixed decimals: 1234.5 → "1,234.50".
 *
 * @param {number} value The number.
 * @param {number} [places] Decimals; defaults to 0.
 * @returns {string} Text.
 */
export function motorNum(value, places = 0) {
  const fixed = formatFixed(Math.abs(value), places);
  const [whole, frac] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${value < 0 ? "−" : ""}${grouped}${frac !== undefined ? `.${frac}` : ""}`;
}

/**
 * Euros: 1440 → "€1,440"; 296.571 with 2 places → "€296.57".
 *
 * @param {number} value Amount in euros.
 * @param {number} [places] Decimals; defaults to 0.
 * @returns {string} Text.
 */
export function motorEur(value, places = 0) {
  return `${value < 0 ? "−" : ""}€${motorNum(Math.abs(value), places)}`;
}

/**
 * A share as a percentage: 0.0514 with 2 places → "5.14%".
 *
 * @param {number} share A share between 0 and 1 (or beyond).
 * @param {number} [places] Decimals; defaults to 1.
 * @returns {string} Text.
 */
export function motorPct(share, places = 1) {
  return `${motorNum(share * 100, places)}%`;
}

/**
 * A plain decimal with fixed places and a true minus sign: 0.078 with 4 → "0.0780".
 *
 * @param {number} value The number.
 * @param {number} places Decimals.
 * @returns {string} Text.
 */
export function motorDec(value, places) {
  return motorNum(value, places);
}

/**
 * number_entry.js — reading a figure the learner types on the stage.
 *
 * Pure: accepts digits, a decimal point, thousands commas and a leading minus
 * (a hyphen or the true minus sign "−"); anything else is rejected, so a wrong
 * entry is never silently read as a different number.
 */

const numberEntryPattern = /^[−-]?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^[−-]?\d+(?:\.\d+)?$/;

/**
 * Read a typed figure.
 *
 * @param {*} text What the entry holds, e.g. `"1,250"`, `"−50"`, `"12.5"`.
 * @returns {{ok: true, value: number}|{ok: false, reason: string}} The number,
 *   or a short reason the entry cannot be read.
 */
export function numberEntryParse(text) {
  if (typeof text !== "string") return { ok: false, reason: "not a figure" };
  const trimmed = text.trim();
  if (!trimmed || !numberEntryPattern.test(trimmed)) {
    return { ok: false, reason: "not a figure" };
  }
  const value = Number(trimmed.replace(/,/g, "").replace("−", "-"));
  if (!Number.isFinite(value)) return { ok: false, reason: "not a figure" };
  return { ok: true, value };
}

/**
 * Write a number the way the entry shows it after locking in: thousands
 * commas, the true minus sign, and decimals kept only when the number has them.
 *
 * @param {number} value The number to write.
 * @returns {string} e.g. `"1,250"`, `"−50"`, `"12.5"`.
 */
export function numberEntryFormat(value) {
  const sign = value < 0 ? "−" : "";
  const parts = String(Math.abs(value)).split(".");
  const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return sign + whole + (parts[1] ? `.${parts[1]}` : "");
}
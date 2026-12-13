/**
 * failure.js — how a run that failed is reported.
 *
 * Leaving a scene aborts its helpers on purpose: that is not a fault and is
 * swallowed. Anything else is a fault in the engine, and it must reach the
 * console: a promise nobody reports is a picture that simply never appears,
 * with nothing on screen or in the log to say why.
 */

/**
 * True when an error only says the run was left on purpose.
 *
 * @param {*} error Whatever a promise rejected with.
 * @returns {boolean} True for an abort, false for every real fault.
 */
export function failureIsAbort(error) {
  return Boolean(error) && error.name === "AbortError";
}

/**
 * Report a fault that is not an abort. Aborts are ignored.
 *
 * @param {*} error Whatever a promise rejected with.
 * @param {string} where What was running, e.g. `"the widget bench"`.
 * @returns {boolean} True when a fault was reported.
 */
export function failureReport(error, where) {
  if (failureIsAbort(error)) return false;
  console.error(`${where} failed:`, error);
  return true;
}

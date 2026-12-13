/**
 * range_control.js — the state a slider and a dial share: a value inside a
 * range, optional stops to snap to, a live `onChange`, the set of values the
 * learner has reached, and the `until` condition that lets the ask finish
 * 900 ms after it first holds and the handle is released.
 *
 * No drawing here; the slider and dial each draw this state their own way.
 */

import {
  widgetQuantize, widgetSnapToStop, widgetNeighbourStop, widgetStopValues, widgetClamp,
} from "../../domain/widget_math.js";

/** How long after `until` holds, and the handle is released, the ask resolves. */
export const rangeSettleMs = 900;

/**
 * @typedef {Object} RangeOptions
 * @property {number} min
 * @property {number} max
 * @property {number} [step]
 * @property {number} [value] Starting value; the minimum when omitted.
 * @property {Array<number|{value: number, label?: string}>} [stops]
 * @property {(value: number) => string} [format]
 * @property {(value: number) => void} [onChange] Called live while the value moves.
 * @property {(value: number, visited: Set<number>) => boolean} [until]
 * @property {number} [target] With `tolerance`: resolve on release instead of `until`.
 * @property {number} [tolerance]
 */

/**
 * Build the shared state.
 *
 * @param {RangeOptions} interaction The widget's options.
 * @param {Object} hooks
 * @param {(value: number) => void} hooks.draw Put the value on screen.
 * @param {(value: number) => void} hooks.resolve Finish the ask with this value.
 * @param {(ms: number) => Promise<void>} hooks.later Abort-aware delay.
 * @param {() => boolean} hooks.aborted
 * @returns {Object} `{ value, visited, set, nudge, jump, grab, release, key, autoTour, text, stops }`.
 */
export function rangeControlCreate(interaction, hooks) {
  const min = interaction.min;
  const max = interaction.max;
  const step = interaction.step;
  const stops = widgetStopValues(interaction.stops);
  const releaseMode = interaction.target !== undefined && interaction.tolerance !== undefined;
  const until = interaction.until || (() => true);
  const visited = new Set();
  let value = widgetQuantize(interaction.value === undefined ? min : interaction.value, min, max, step);
  let held = false;
  let satisfied = false;
  let settling = false;

  const text = (candidate) => (interaction.format ? interaction.format(candidate) : String(candidate));

  /** Note the values the learner has reached: every stop, or both extremes. */
  const note = () => {
    if (stops.length) {
      const snapped = widgetSnapToStop(value, stops);
      if (Math.abs(snapped - value) < 1e-9) visited.add(snapped);
    }
    if (Math.abs(value - min) < 1e-9) visited.add(min);
    if (Math.abs(value - max) < 1e-9) visited.add(max);
  };

  /** Resolve once `until` has held, the handle is released and 900 ms pass. */
  const consider = () => {
    if (releaseMode || settling || hooks.aborted()) return;
    if (!satisfied && until(value, visited)) satisfied = true;
    if (!satisfied || held) return;
    settling = true;
    hooks.later(rangeSettleMs).then(() => {
      if (!hooks.aborted()) hooks.resolve(value);
    }, () => {});
  };

  /**
   * Put the control at a value, snapped to a stop when there are stops.
   *
   * @param {number} raw Any value.
   * @param {boolean} [snap] Snap to the nearest stop; false keeps the exact value.
   * @returns {void}
   */
  const set = (raw, snap = true) => {
    let next = widgetClamp(raw, min, max);
    if (stops.length && snap) next = widgetSnapToStop(next, stops);
    next = widgetQuantize(next, min, max, step);
    const changed = next !== value;
    value = next;
    note();
    hooks.draw(value);
    if (changed && interaction.onChange) interaction.onChange(value);
    consider();
  };

  /** One step or one stop in a direction. @param {number} direction @param {number} [times] */
  const nudge = (direction, times = 1) => {
    if (stops.length) {
      let next = value;
      for (let count = 0; count < times; count += 1) next = widgetNeighbourStop(next, stops, direction);
      set(next, false);
      return;
    }
    const size = step > 0 ? step : (max - min) / 100;
    set(value + direction * size * times, false);
  };

  /** Home or End. @param {"min"|"max"} end */
  const jump = (end) => set(end === "min" ? min : max, false);

  const grab = () => { held = true; };
  const release = () => {
    held = false;
    if (releaseMode) {
      hooks.resolve(value);
      return;
    }
    consider();
  };

  /** A keyboard move counts as a grab and release, so `until` can be met without a pointer. */
  const key = (move) => {
    grab();
    move();
    release();
  };

  /**
   * Under `auto`: move through every stop, or to both ends, 500 ms apart,
   * then release. In release mode, go straight to the target.
   *
   * @returns {Promise<void>}
   */
  const autoTour = async () => {
    await hooks.later(600);
    if (releaseMode) {
      set(interaction.target, false);
      release();
      return;
    }
    const route = stops.length ? stops : [min, max];
    grab();
    for (const stop of route) {
      set(stop, false);
      await hooks.later(500);
    }
    release();
  };

  note();
  // The widget draws the starting value itself once it holds this handle: its
  // drawing reads the handle's text and visited set.
  return { value: () => value, visited, set, nudge, jump, grab, release, key, autoTour, text, stops };
}

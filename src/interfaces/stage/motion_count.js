/**
 * motion_count.js — counts a number up or down inside a text node, for the
 * scenes' figures. Under reduced motion the final value appears at once; a
 * paused film holds the count where it is.
 */

import { motionAbortError, motionQuiet } from "./motion.js";

/**
 * Count a number up or down inside a text node.
 *
 * @param {Element} node The text element to write into.
 * @param {number} from Starting value.
 * @param {number} to Ending value.
 * @param {number} ms How long the count takes.
 * @param {(value: number) => string} [format] Renders each step; rounds by default.
 * @param {{signal?: AbortSignal, reducedMotion?: boolean, isPaused?: () => boolean}} [env]
 * @returns {Promise<void>} Resolves when the count reaches `to`.
 */
export function motionCountTo(node, from, to, ms, format, env = {}) {
  const render = format || ((value) => String(Math.round(value)));
  const write = (value) => {
    node.textContent = render(value);
  };
  if (env.reducedMotion || ms <= 0) {
    write(to);
    return motionQuiet(Promise.resolve());
  }
  if (env.signal && env.signal.aborted) return motionQuiet(Promise.reject(motionAbortError()));
  return motionQuiet(new Promise((resolve, reject) => {
    let startedAt = performance.now();
    let frame = 0;
    let stopped = false;
    let pausedAt = 0;
    const onAbort = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      if (env.signal) env.signal.removeEventListener("abort", onAbort);
      reject(motionAbortError());
    };
    if (env.signal) env.signal.addEventListener("abort", onAbort, { once: true });
    const step = (now) => {
      if (stopped) return;
      // A paused film holds the count where it is; the pause is not counted.
      if (env.isPaused && env.isPaused()) {
        if (!pausedAt) pausedAt = now;
        frame = requestAnimationFrame(step);
        return;
      }
      if (pausedAt) {
        startedAt += now - pausedAt;
        pausedAt = 0;
      }
      const progress = Math.min(1, (now - startedAt) / ms);
      write(from + (to - from) * progress);
      if (progress < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      write(to);
      if (env.signal) env.signal.removeEventListener("abort", onAbort);
      resolve();
    };
    frame = requestAnimationFrame(step);
  }));
}

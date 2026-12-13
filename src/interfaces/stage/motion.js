/**
 * motion.js — the Web Animations wrappers every scene animates through.
 *
 * All helpers take `env = { signal, reducedMotion, isPaused }`. Each returns a
 * promise that rejects with an `AbortError` when the scene is left, and under
 * reduced motion jumps straight to the final state instead of moving.
 * A paused film (`env.isPaused()` true) holds animations and waits where they
 * are; they carry on from the same point when the film resumes.
 *
 * Every promise returned here is marked handled. Scene code often starts a
 * movement without awaiting it; when the scene is left, that movement must end
 * quietly, not as an unhandled rejection. Code that awaits still gets the error.
 */

const motionReducedWaitCapMs = 250;
const motionPollMs = 50;

/**
 * The error every helper rejects with when the scene is aborted.
 *
 * @returns {Error} An error whose `name` is `"AbortError"`.
 */
export function motionAbortError() {
  const error = new Error("the scene was left");
  error.name = "AbortError";
  return error;
}

/**
 * Mark a promise as handled, so an abort that nobody awaits stays silent.
 * The promise itself still rejects for anyone who awaits it.
 *
 * @param {Promise<*>} promise
 * @returns {Promise<*>} The same promise.
 */
export function motionQuiet(promise) {
  promise.catch(() => {});
  return promise;
}

/**
 * Settle one animation promise: resolve when it ends, reject when it is
 * cancelled or the scene is aborted.
 *
 * @param {Promise<*>} pending The animation's own promise.
 * @param {Animation} [animation] Cancelled when the scene is aborted.
 * @param {AbortSignal} [signal] The scene's signal.
 * @returns {Promise<void>} Resolves when the movement has finished.
 */
function motionSettle(pending, animation, signal) {
  if (signal && signal.aborted) {
    if (animation) animation.cancel();
    return motionQuiet(Promise.reject(motionAbortError()));
  }
  return motionQuiet(new Promise((resolve, reject) => {
    const onAbort = () => {
      if (animation) animation.cancel();
      reject(motionAbortError());
    };
    if (signal) signal.addEventListener("abort", onAbort, { once: true });
    const finish = (error) => {
      if (signal) signal.removeEventListener("abort", onAbort);
      if (error) reject(error);
      else resolve();
    };
    pending.then(() => finish(null), () => finish(motionAbortError()));
  }));
}

/**
 * Turn one animation into the timing options WAAPI expects.
 *
 * @param {Object} [options] `duration`, `delay`, `easing`, `iterations`.
 * @param {boolean} reduced Skip the movement entirely.
 * @returns {Object} Keyframe effect options, always with `fill: "forwards"`.
 */
function motionTiming(options = {}, reduced) {
  const timing = {
    duration: options.duration === undefined ? 300 : options.duration,
    delay: options.delay === undefined ? 0 : options.delay,
    easing: options.easing === undefined ? "ease" : options.easing,
    iterations: options.iterations === undefined ? 1 : options.iterations,
    fill: "forwards",
  };
  if (reduced) {
    timing.duration = 0;
    timing.delay = 0;
  }
  return timing;
}

/**
 * Animate one node and resolve when the movement ends.
 *
 * An animation with `iterations: Infinity` never ends, so this resolves as soon
 * as it is running; it is still cancelled when the scene is aborted. Under
 * reduced motion the final keyframe is applied at once.
 *
 * @param {Element} node The element to move.
 * @param {Array<Object<string, *>>} keyframes WAAPI keyframes.
 * @param {Object} [options] `duration`, `delay`, `easing`, `iterations`.
 * @param {{signal?: AbortSignal, reducedMotion?: boolean, isPaused?: () => boolean}} [env]
 * @returns {Promise<void>} Resolves when the movement ends.
 */
export function motionAnimate(node, keyframes, options = {}, env = {}) {
  const timing = motionTiming(options, Boolean(env.reducedMotion || env.fast));
  const animation = node.animate(keyframes, timing);
  motionQuiet(animation.finished);
  if (env.isPaused && env.isPaused()) animation.pause();
  if (!Number.isFinite(timing.iterations)) {
    if (env.signal && env.signal.aborted) {
      animation.cancel();
      return motionQuiet(Promise.reject(motionAbortError()));
    }
    if (env.signal) {
      env.signal.addEventListener("abort", () => animation.cancel(), { once: true });
    }
    return motionQuiet(Promise.resolve());
  }
  return motionSettle(animation.finished, animation, env.signal);
}

/**
 * Pause for `ms`, cut short under reduced motion. While `env.isPaused()` is
 * true the time does not count down.
 *
 * @param {number} ms How long to wait.
 * @param {{signal?: AbortSignal, reducedMotion?: boolean, isPaused?: () => boolean}} [env]
 * @returns {Promise<void>} Resolves after the wait.
 */
export function motionWait(ms, env = {}) {
  // Fast mode replays earlier beats to rebuild a page: no waiting at all.
  if (env.fast) return motionSettle(Promise.resolve(), undefined, env.signal);
  const capped = env.reducedMotion ? Math.min(ms, motionReducedWaitCapMs) : ms;
  if (capped <= 0) return motionSettle(Promise.resolve(), undefined, env.signal);
  if (env.signal && env.signal.aborted) return motionQuiet(Promise.reject(motionAbortError()));
  return motionQuiet(new Promise((resolve, reject) => {
    let timer = 0;
    let remaining = capped;
    let last = performance.now();
    const onAbort = () => {
      clearTimeout(timer);
      reject(motionAbortError());
    };
    const finish = () => {
      if (env.signal) env.signal.removeEventListener("abort", onAbort);
      resolve();
    };
    if (env.signal) env.signal.addEventListener("abort", onAbort, { once: true });
    if (!env.isPaused) {
      timer = setTimeout(finish, capped);
      return;
    }
    // A paused film: count down only while it runs, checking every few milliseconds.
    const tick = () => {
      const now = performance.now();
      if (!env.isPaused()) remaining -= now - last;
      last = now;
      if (remaining <= 0) finish();
      else timer = setTimeout(tick, Math.min(motionPollMs, Math.max(remaining, 1)));
    };
    timer = setTimeout(tick, motionPollMs);
  }));
}

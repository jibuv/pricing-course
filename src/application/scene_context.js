/**
 * scene_context.js — the `ctx` a scene is handed, from section 5 of the
 * engineering brief. A scene may use nothing else: no globals, no DOM outside
 * `root`, no timers of its own.
 *
 * `hint` is the one member beyond the brief's table: it lets a scene put a
 * short line of feedback on the caption layer without reaching for it.
 */

import { svgEl } from "../interfaces/stage/svg.js";
import { motionAnimate, motionWait } from "../interfaces/stage/motion.js";
import { motionCountTo } from "../interfaces/stage/motion_count.js";

/**
 * Build a scene context.
 *
 * @param {Object} deps
 * @param {SVGGElement} deps.root The scene's own `<g>`.
 * @param {AbortSignal} deps.signal Aborts every helper when the scene is left.
 * @param {boolean} deps.reducedMotion True when movement should be cut to a still.
 * @param {(interaction: Object) => Promise<*>} deps.ask Hands control to the learner.
 * @param {(text: string, ms: number) => void} [deps.showHint] Replaces the caption briefly.
 * @param {() => boolean} [deps.isPaused] True while the film is paused; a count holds still.
 * @param {() => boolean} [deps.isFast] True while earlier beats are replayed to rebuild a page.
 * @returns {Object} The `ctx` object described in the brief.
 */
export function sceneContextCreate(deps) {
  // `fast` is read on every call: the player turns it on while it replays earlier
  // beats to rebuild a page, then off for the beat the learner sees.
  const isFast = deps.isFast || (() => false);
  const env = {
    signal: deps.signal, isPaused: deps.isPaused,
    get reducedMotion() { return deps.reducedMotion || isFast(); },
    get fast() { return isFast(); },
  };

  return {
    root: deps.root,
    el: (tag, attrs, parent) => svgEl(tag, attrs, parent || deps.root),
    animate: (node, keyframes, options) => motionAnimate(node, keyframes, options, env),
    wait: (ms) => motionWait(ms, env),
    countTo: (node, from, to, ms, format) => motionCountTo(node, from, to, ms, format, env),
    ask: (interaction) => deps.ask(interaction),
    hint: (text, ms) => {
      if (deps.showHint) deps.showHint(text, ms);
    },
    signal: deps.signal,
    get reducedMotion() { return deps.reducedMotion || isFast(); },
  };
}

/**
 * ambient.js — the slow drift of light under every scene, so the frame is
 * never still. Motes are placed from a seed (the same every time), drift and
 * pulse forever, and stop when the scene's root is cleared. Nothing moves
 * under reduced motion.
 */

import { svgEl } from "./svg.js";
import { rngCreate } from "../../domain/rng.js";

/**
 * Add drifting motes of light behind a scene's artwork.
 *
 * @param {Object} ctx The scene context.
 * @param {{count?: number, seed?: number, tone?: string, parent?: Element}} [opts] Options.
 * @returns {Element} The motes' group (first child of the parent, so it sits behind).
 */
export function stageAmbient(ctx, opts = {}) {
  const parent = opts.parent || ctx.root;
  const rng = rngCreate(opts.seed || 11);
  const group = svgEl("g", { class: "stage-ambient", "aria-hidden": "true" });
  parent.insertBefore(group, parent.firstChild);
  const tone = opts.tone || "prompt";
  for (let i = 0; i < (opts.count || 26); i += 1) {
    const r = 1.5 + rng.next() * 3.5;
    const mote = svgEl("circle", {
      cx: 40 + rng.next() * 1520, cy: 30 + rng.next() * 640, r,
      style: `fill: var(--tone-${tone}); opacity: ${0.08 + rng.next() * 0.2}`,
    }, group);
    if (ctx.reducedMotion || typeof mote.animate !== "function") continue;
    const dx = (rng.next() - 0.5) * 120;
    const dy = -20 - rng.next() * 60;
    mote.animate([
      { transform: "translate(0px, 0px)", opacity: 0.05 },
      { transform: `translate(${dx / 2}px, ${dy / 2}px)`, opacity: 0.35 },
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.05 },
    ], { duration: 9000 + rng.next() * 9000, delay: -rng.next() * 9000, iterations: Infinity, easing: "ease-in-out" });
  }
  return group;
}

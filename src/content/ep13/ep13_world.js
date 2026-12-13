/**
 * ep13_world.js — pictures and helpers episode 13 (The Mixing Room) shares:
 * the figures it reads, level names, a decision loop, a glass flask that
 * fills, and drops that fall from one point to another.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";

/** The episode's own figures. */
export const ep13F = bibleFigures.ep13;
export const ep13Comb = bibleFigures.ep13.combine;

/** Plain names for factor levels, as shown on screen. */
export const ep13Names = {
  "driver_age=18-24": "Driver 18–24", "body=hatchback": "Hatchback", "body=suv": "SUV", "body=sports": "Sports car",
  "location=metro": "Metro", "vehicle_age=0-2": "Car 0–2 years", "vehicle_age=8+": "Car 8+ years",
  "value_band=over_40k": "Value over €40k",
};

/** Plain names for the four perils. */
export const ep13Perils = {
  od_partial: "Own damage, repairs", od_total_loss: "Own damage, total losses",
  tp_property: "Third-party property", tp_injury: "Third-party bodily injury",
};

/** A relativity as shown: three decimals. */
export const ep13Rel = (v) => motorDec(v, 3);

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep13Choose(ctx, group, spec) {
  const ms = spec.ms || 6000;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/**
 * A glass flask with a label and liquid that can be set to a level from 0 to 1.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, tone: string, title: string, value: string, level?: number}} spec Centre-bottom, tone and text.
 * @returns {{group: Element, liquid: Element, fill: function(number): void}} The flask.
 */
export function ep13Flask(ctx, parent, spec) {
  const g = ctx.el("g", { class: "ep13-flask" }, parent);
  const { x, y } = spec;
  const w = 180;
  const h = 220;
  const clip = `ep13-clip-${Math.round(x)}-${Math.round(y)}`;
  const defs = ctx.el("defs", {}, g);
  const cp = ctx.el("clipPath", { id: clip }, defs);
  const shape = `M${x - 30} ${y - h} L${x - 30} ${y - h + 70} L${x - w / 2} ${y - 20} Q${x - w / 2} ${y} ${x - w / 2 + 20} ${y} L${x + w / 2 - 20} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y - 20} L${x + 30} ${y - h + 70} L${x + 30} ${y - h} Z`;
  ctx.el("path", { d: shape }, cp);
  const liquid = ctx.el("rect", { x: x - w / 2, y: y - h * (spec.level ?? 0.6), width: w, height: h, style: `fill: var(--tone-${spec.tone}); fill-opacity: 0.85`, "clip-path": `url(#${clip})` }, g);
  ctx.el("path", { d: shape, style: "fill: rgba(255,255,255,0.06); stroke: rgba(251,241,220,0.75); stroke-width: 4; stroke-linejoin: round" }, g);
  ctx.el("rect", { x: x - 40, y: y - h - 14, width: 80, height: 16, rx: 6, style: "fill: rgba(251,241,220,0.75)" }, g);
  sceneText(ctx, g, spec.title, x, y + 44, { anchor: "middle", tone: spec.tone });
  sceneText(ctx, g, spec.value, x, y + 80, { anchor: "middle", cls: "scene-small" });
  return {
    group: g,
    liquid,
    fill(level) { liquid.setAttribute("y", String(y - h * level)); },
  };
}

/**
 * Drops falling from (x1, y1) to (x2, y2) in a tone, one after another.
 *
 * @returns {Promise<void>}
 */
export async function ep13Pour(ctx, parent, from, to, tone, count = 4) {
  for (let i = 0; i < count; i += 1) {
    const drop = ctx.el("circle", { cx: from[0], cy: from[1], r: 12, style: `fill: var(--tone-${tone})` }, parent);
    await ctx.animate(drop, [{ transform: "translate(0px, 0px)", opacity: 1 },
      { transform: `translate(${to[0] - from[0]}px, ${to[1] - from[1]}px)`, opacity: 0.2 }], { duration: 320, easing: "ease-in" });
    drop.remove();
  }
}

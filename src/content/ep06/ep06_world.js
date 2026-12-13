/**
 * ep06_world.js — pictures and helpers episode 6 (Frequency Street) shares:
 * the figures it reads, level names, a decision loop, and a chart of fitted
 * relativities with their ranges of plausible values and the true values.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";

/** The episode's own figures and the Small Motor Book's frequency model. */
export const ep06F = bibleFigures.ep06;
export const ep06Od = bibleFigures.small.od_frequency;
export const ep06Model = bibleFigures.small.od_frequency.model;

/** Plain names for factor levels, as shown on screen. */
export const ep06Names = {
  "driver_age=18-24": "Driver 18–24", "driver_age=25-39": "Driver 25–39", "driver_age=40-59": "Driver 40–59",
  "driver_age=60+": "Driver 60+", "body=hatchback": "Hatchback", "body=sedan": "Sedan", "body=suv": "SUV",
  "body=sports": "Sports car", "location=metro": "Metro", "location=other_urban": "Other urban",
  "location=rural": "Rural", "vehicle_age=0-2": "Car 0–2 years old", "vehicle_age=3-7": "Car 3–7 years old",
  "vehicle_age=8+": "Car 8+ years old",
};

/** A relativity as shown: three decimals. */
export const ep06Rel = (v) => motorDec(v, 3);

/** A fitted relativity from the Small Motor Book model, by key. */
export const ep06Fit = (key) => ep06Model.relativities[key];

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep06Choose(ctx, group, spec) {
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
 * A chart of relativities: one row per level, a range bar (plausible values),
 * a dot (fitted), and a hidden tick for the true value. Axis from lo to hi.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, width: number, step: number, lo: number, hi: number, keys: string[]}} spec Layout.
 * @returns {{group: Element, rows: Object[], sx: function(number): number}} The chart.
 */
export function ep06RangeChart(ctx, parent, spec) {
  const group = ctx.el("g", { class: "ep06-range-chart" }, parent);
  const sx = (v) => spec.x + ((v - spec.lo) / (spec.hi - spec.lo)) * spec.width;
  const bottom = spec.y + spec.keys.length * spec.step - spec.step / 2;
  const axis = ctx.el("g", {}, group);
  for (let v = Math.ceil(spec.lo * 5) / 5; v <= spec.hi + 1e-9; v += 0.2) {
    const x = sx(v);
    const one = Math.abs(v - 1) < 1e-9;
    ctx.el("line", { x1: x, y1: spec.y - spec.step / 2, x2: x, y2: bottom, style: `stroke: rgba(251,241,220,${one ? 0.55 : 0.12}); stroke-width: ${one ? 3 : 2}` }, axis);
    sceneText(ctx, axis, motorDec(v, 1), x, bottom + 30, { anchor: "middle", cls: "scene-small" });
  }
  const rows = spec.keys.map((key, i) => {
    const y = spec.y + i * spec.step;
    const r = ep06Model.relativities[key];
    const g = ctx.el("g", {}, group);
    sceneText(ctx, g, ep06Names[key], spec.x - 24, y + 8, { anchor: "end", cls: "scene-small" });
    const range = ctx.el("rect", { x: sx(r.low), y: y - 7, width: sx(r.high) - sx(r.low), height: 14, rx: 7, style: "fill: var(--tone-model); fill-opacity: 0.45" }, g);
    const dot = ctx.el("circle", { cx: sx(r.fitted), cy: y, r: 11, style: "fill: var(--tone-model)" }, g);
    const value = sceneText(ctx, g, ep06Rel(r.fitted), spec.x + spec.width + 24, y + 8, { cls: "scene-small", tone: "model" });
    const t = ep06Od.true[key];
    const truth = ctx.el("g", {}, g);
    ctx.el("line", { x1: sx(t), y1: y - 20, x2: sx(t), y2: y + 20, style: "stroke: var(--tone-sun); stroke-width: 5; stroke-linecap: round" }, truth);
    const trueText = sceneText(ctx, truth, `true ${motorDec(t, 2)}`, spec.x + spec.width + 120, y + 8, { cls: "scene-small", tone: "sun" });
    for (const n of [range, truth]) n.style.opacity = "0";
    return { key, g, range, dot, value, truth, trueText, y };
  });
  return { group, rows, sx };
}

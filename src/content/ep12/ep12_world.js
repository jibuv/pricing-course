/**
 * ep12_world.js — pictures and helpers episode 12 (The Desert Crossing)
 * shares: its figures, level names, a decision loop, the desert backdrop, a
 * block of claim dots, and a relativity chart with ranges and true values.
 * Colours: claims = injury claims, sky = property-damage claims, model =
 * borrowed or fitted values, sun = the simulator's truth, cost = euros,
 * rose = cost above the cap.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";

/** The episode's own figures, by part. */
export const ep12F = bibleFigures.ep12;
export const ep12Thin = ep12F.thin;
export const ep12Borrow = ep12F.borrow;
export const ep12Resim = ep12F.resim;
export const ep12Cred = ep12F.credibility;
export const ep12Pool = ep12F.pooling;
export const ep12Large = ep12F.large;
export const ep12Pareto = ep12F.pareto;
export const ep12Payoff = ep12F.payoff;
export const ep12Exposure = bibleFigures.small.portfolio.exposure;

/** The five non-base levels the injury models estimate, in chart order. */
export const ep12Keys = ["driver_age=18-24", "driver_age=40-59", "driver_age=60+", "location=metro", "location=rural"];

/** Plain names for levels, as shown on screen. */
export const ep12Names = {
  "driver_age=18-24": "Driver 18–24", "driver_age=25-39": "Driver 25–39", "driver_age=40-59": "Driver 40–59",
  "driver_age=60+": "Driver 60+", "location=metro": "Metro", "location=other_urban": "Other urban", "location=rural": "Rural",
};

/** A relativity as shown: three decimals. */
export const ep12Rel = (v) => motorDec(v, 3);

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep12Choose(ctx, group, spec) {
  const ms = spec.ms || 7000;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/** Three choice tabs in a row at height y. */
export function ep12Tabs(ids, labels, y = 540) {
  return ids.map((id, i) => ({ id, label: labels[i], x: 230 + i * 390, y, width: 360, height: 90 }));
}

/**
 * The desert: sky glow, a low sun, dunes and a straight road to the horizon.
 *
 * @returns {Element} The backdrop's group.
 */
export function ep12Desert(ctx, parent, opts = {}) {
  const g = ctx.el("g", { class: "ep12-desert" }, parent);
  const dim = opts.dim ? 0.45 : 1;
  ctx.el("circle", { cx: 1280, cy: 170, r: 90, style: `fill: var(--tone-sun); opacity: ${0.85 * dim}` }, g);
  ctx.el("path", { d: "M0 430 Q260 360 520 420 T1040 410 T1600 400 L1600 680 L0 680 Z", style: `fill: #8A6A2E; opacity: ${0.55 * dim}` }, g);
  ctx.el("path", { d: "M0 500 Q340 450 700 500 T1600 490 L1600 680 L0 680 Z", style: `fill: #B08A45; opacity: ${0.5 * dim}` }, g);
  ctx.el("path", { d: "M760 430 L840 430 L1080 680 L520 680 Z", style: `fill: #2E2618; opacity: ${0.85 * dim}` }, g);
  for (let i = 0; i < 5; i += 1) {
    const y = 445 + i * 48;
    const w = 6 + i * 4;
    ctx.el("rect", { x: 800 - w / 2, y, width: w, height: 18 + i * 6, style: `fill: rgba(251,241,220,${0.6 * dim})` }, g);
  }
  return g;
}

/**
 * A block of small squares, one per claim, filled row by row.
 *
 * @param {{x: number, y: number, n: number, cols: number, size?: number, gap?: number, tone: string}} spec Layout.
 * @returns {{group: Element, cells: Element[]}} The block.
 */
export function ep12Dots(ctx, parent, spec) {
  const size = spec.size || 9;
  const gap = spec.gap || 3;
  const group = ctx.el("g", {}, parent);
  const cells = [];
  for (let i = 0; i < spec.n; i += 1) {
    const cx = spec.x + (i % spec.cols) * (size + gap);
    const cy = spec.y + Math.floor(i / spec.cols) * (size + gap);
    cells.push(ctx.el("rect", { x: cx, y: cy, width: size, height: size, rx: 2, style: `fill: var(--tone-${spec.tone})` }, group));
  }
  return { group, cells };
}

/**
 * A relativity chart: one row per level, an axis from lo to hi with a bright line at 1.
 * Each row gets a label; markers are added by the caller through `sx` and the row's y.
 *
 * @param {{x: number, y: number, width: number, step: number, lo: number, hi: number, ticks: number[], keys: string[]}} spec Layout.
 * @returns {{group: Element, sx: function(number): number, ys: number[], bottom: number}} The chart.
 */
export function ep12Chart(ctx, parent, spec) {
  const group = ctx.el("g", { class: "ep12-chart" }, parent);
  const sx = (v) => spec.x + ((v - spec.lo) / (spec.hi - spec.lo)) * spec.width;
  const top = spec.y - spec.step / 2;
  const bottom = spec.y + spec.keys.length * spec.step - spec.step / 2;
  for (const v of spec.ticks) {
    const one = Math.abs(v - 1) < 1e-9;
    ctx.el("line", { x1: sx(v), y1: top, x2: sx(v), y2: bottom, style: `stroke: rgba(251,241,220,${one ? 0.55 : 0.14}); stroke-width: ${one ? 3 : 2}` }, group);
    sceneText(ctx, group, motorDec(v, 1), sx(v), bottom + 30, { anchor: "middle", cls: "scene-small" });
  }
  const ys = spec.keys.map((key, i) => {
    const y = spec.y + i * spec.step;
    sceneText(ctx, group, ep12Names[key], spec.x - 24, y + 8, { anchor: "end", cls: "scene-small" });
    return y;
  });
  return { group, sx, ys, bottom };
}

/** A range bar (low to high) with a dot at the fitted value. */
export function ep12RangeMark(ctx, parent, chart, y, r, tone) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: chart.sx(r.low), y: y - 7, width: chart.sx(r.high) - chart.sx(r.low), height: 14, rx: 7, style: `fill: var(--tone-${tone}); fill-opacity: 0.4` }, g);
  ctx.el("circle", { cx: chart.sx(r.fitted), cy: y, r: 11, style: `fill: var(--tone-${tone})` }, g);
  return g;
}

/** The simulator's true value: a yellow tick. */
export function ep12TrueTick(ctx, parent, chart, y, v) {
  return ctx.el("line", { x1: chart.sx(v), y1: y - 22, x2: chart.sx(v), y2: y + 22, style: "stroke: var(--tone-sun); stroke-width: 6; stroke-linecap: round" }, parent);
}

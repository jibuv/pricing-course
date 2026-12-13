/**
 * ep15_world.js — what episode 15 (The Regulator's Gate) shares: its figures,
 * a choice loop for decisions, the gate itself, and a price axis with a band.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorEur } from "../shared/motor_format.js";

/** The episode's own figures. */
export const ep15F = bibleFigures.ep15;
export const ep15Dis = bibleFigures.ep15.dislocation;
export const ep15Cap = bibleFigures.ep15.capping;
export const ep15Years = bibleFigures.ep15.years;
export const ep15Twist = bibleFigures.ep15.twist;
export const ep15Fair = bibleFigures.ep15.fairness;
export const ep15Ret = bibleFigures.ep15.retention;
export const ep15Mkt = bibleFigures.ep15.markets;
export const ep15Rohan = bibleFigures.rohan;

/** A Tiny Motor Book cell of the dislocation by age level a and body level b. */
export const ep15Cell = (a, b) => ep15Dis.cells.find((c) => c.a === a && c.b === b);

/** A signed percentage with one decimal: 0.236 → "+23.6%". */
export const ep15Signed = (pct, places = 1) => `${pct > 0 ? "+" : pct < 0 ? "−" : ""}${Math.abs(pct).toFixed(places)}%`;

/** A price change as the caption shows it, from a share (−0.1119 → "−11.2%"). */
export const ep15Chg = (share) => ep15Signed(Math.round(share * 1000) / 10);

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep15Choose(ctx, group, spec) {
  const ms = spec.ms || 6000;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) {
      group.replaceChildren();
      return;
    }
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/**
 * Three options in a row, 340 wide, centred on the stage.
 *
 * @param {{id: string, label: string}[]} items The options.
 * @param {number} y Top of the row.
 * @returns {Object[]} Options for the choice widget.
 */
export function ep15Row(items, y) {
  const w = items.length > 3 ? 300 : 340;
  const gap = 30;
  const left = 800 - (items.length * w + (items.length - 1) * gap) / 2;
  return items.map((it, i) => ({ ...it, x: left + i * (w + gap), y, width: w, height: 90 }));
}

/**
 * The gate: two stone pillars and a barrier arm, centred on x, standing on y.
 *
 * @returns {{group: Element, arm: Element}} The gate and its arm.
 */
export function ep15Gate(ctx, parent, x, y) {
  const g = ctx.el("g", { class: "ep15-gate" }, parent);
  for (const dx of [-170, 130]) {
    ctx.el("rect", { x: x + dx, y: y - 300, width: 40, height: 300, rx: 6, style: "fill: var(--tone-model); opacity: 0.85" }, g);
    ctx.el("rect", { x: x + dx - 10, y: y - 320, width: 60, height: 26, rx: 6, style: "fill: var(--tone-model)" }, g);
  }
  ctx.el("rect", { x: x - 200, y: y - 400, width: 400, height: 50, rx: 10, style: "fill: rgba(255,244,214,0.1); stroke: var(--tone-model); stroke-width: 3" }, g);
  sceneText(ctx, g, "The Regulator's Gate", x, y - 365, { anchor: "middle", size: 26, tone: "model" });
  const arm = ctx.el("g", {}, g);
  ctx.el("rect", { x: x - 130, y: y - 150, width: 260, height: 18, rx: 9, style: "fill: var(--tone-claims)" }, arm);
  for (let i = 0; i < 4; i += 1) ctx.el("rect", { x: x - 110 + i * 60, y: y - 150, width: 26, height: 18, style: "fill: var(--colour-paper)" }, arm);
  return { group: g, arm };
}

/**
 * A horizontal price axis from 0 to max euros, with a tick every `step`.
 *
 * @param {{x: number, y: number, width: number, max: number, step: number}} spec Layout.
 * @returns {{group: Element, sx: function(number): number}} The axis.
 */
export function ep15PriceAxis(ctx, parent, spec) {
  const group = ctx.el("g", {}, parent);
  const sx = (v) => spec.x + (v / spec.max) * spec.width;
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x + spec.width, y2: spec.y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, group);
  for (let v = 0; v <= spec.max; v += spec.step) {
    ctx.el("line", { x1: sx(v), y1: spec.y - 8, x2: sx(v), y2: spec.y + 8, style: "stroke: rgba(251,241,220,0.6); stroke-width: 2" }, group);
    sceneText(ctx, group, motorEur(v), sx(v), spec.y + 36, { anchor: "middle", cls: "scene-small" });
  }
  return { group, sx };
}

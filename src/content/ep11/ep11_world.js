/**
 * ep11_world.js — episode 11's shared pictures and figures (The Tuning Shop):
 * the workshop floor with a car on a lift, relativity bars with a tick for the
 * true value, and short names for the figures every scene file reads.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";

/** Episode 11's own figures (tools/bible/figures_ep11.py). */
export const ep11Fig = bibleFigures.ep11;
/** Rohan's own-damage frequency, with and without the young × sports term. */
export const ep11RohanWith = bibleFigures.rohan.od_frequency;
export const ep11RohanWithout = bibleFigures.rohan.od_frequency_without_interaction;
/** The Small Motor Book's main-effects own-damage frequency model (Frequency Street). */
export const ep11MainModel = bibleFigures.small.od_frequency.model;
/** The Tiny Motor Book's fit and its likelihood ratio test. */
export const ep11TinyFit = bibleFigures.tiny.fit;
export const ep11TinyTest = bibleFigures.tiny.lr_test.x1;

/**
 * The workshop: a floor, a sign and a two-post lift holding a sports car.
 *
 * @returns {{group: Element, car: Element, lift: Element}} The picture.
 */
export function ep11Workshop(ctx, parent) {
  const group = ctx.el("g", {}, parent);
  ctx.el("rect", { x: 0, y: 600, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" }, group);
  for (const x of [520, 1080]) {
    ctx.el("rect", { x: x - 14, y: 250, width: 28, height: 350, rx: 6, style: "fill: rgba(251,241,220,0.35)" }, group);
  }
  const lift = ctx.el("g", {}, group);
  ctx.el("rect", { x: 500, y: 0, width: 600, height: 16, rx: 6, style: "fill: var(--tone-model)" }, lift);
  const car = motorCar(ctx, lift, 800, -4, { body: "sports", tone: "claims", scale: 1.5 });
  lift.setAttribute("transform", "translate(0 584)");
  const sign = ctx.el("g", {}, group);
  ctx.el("rect", { x: 610, y: 90, width: 380, height: 76, rx: 14, style: "fill: rgba(255,244,214,0.08); stroke: var(--tone-model); stroke-width: 3" }, sign);
  sceneText(ctx, sign, "The Tuning Shop", 800, 140, { anchor: "middle", tone: "model", size: 38 });
  return { group, car, lift };
}

/**
 * Horizontal relativity bars, each with a white tick at its true value. Bars
 * start at 0, or with `fromOne` at relativity 1 (so shrinkage towards 1 shows
 * as a bar shrinking away). `set(rows)` redraws the bars at new values.
 *
 * @param {{x: number, y: number, width: number, max: number, min?: number, fromOne?: boolean, step?: number,
 *   rows: {label: string, value: number, truth?: number, tone?: string}[]}} spec Layout.
 * @returns {{group: Element, set: function(Object[]): void, bars: Element[]}} The chart.
 */
export function ep11RelBars(ctx, parent, spec) {
  const step = spec.step || 80;
  const group = ctx.el("g", {}, parent);
  const min = spec.min || 0;
  const sx = (v) => spec.x + ((v - min) / (spec.max - min)) * spec.width;
  const start = spec.fromOne ? sx(1) : spec.x;
  ctx.el("line", { x1: sx(1), y1: spec.y - 40, x2: sx(1), y2: spec.y + step * (spec.rows.length - 1) + 30, style: "stroke: rgba(251,241,220,0.35); stroke-width: 2; stroke-dasharray: 6 6" }, group);
  sceneText(ctx, group, "1", sx(1), spec.y - 50, { anchor: "middle", cls: "scene-small" });
  const rows = spec.rows.map((row, i) => {
    const y = spec.y + i * step;
    const label = sceneText(ctx, group, row.label, spec.x - 20, y + 9, { anchor: "end" });
    const bar = ctx.el("rect", { x: spec.x, y: y - 18, width: 0, height: 36, rx: 8, style: `fill: var(--tone-${row.tone || "model"})` }, group);
    const tick = ctx.el("rect", { x: 0, y: y - 28, width: 6, height: 56, rx: 3, style: "fill: var(--tone-paper)" }, group);
    const value = sceneText(ctx, group, "", 0, y + 9, {});
    return { label, bar, tick, value, y };
  });
  const set = (data) => {
    data.forEach((row, i) => {
      const r = rows[i];
      r.label.textContent = row.label;
      r.bar.setAttribute("x", Math.min(start, sx(row.value)));
      r.bar.setAttribute("width", Math.max(3, Math.abs(sx(row.value) - start)));
      r.value.textContent = row.text || motorDec(row.value, 3);
      r.value.setAttribute("x", Math.max(start, sx(row.value), row.truth ? sx(row.truth) : 0) + 22);
      r.tick.style.display = row.truth ? "" : "none";
      if (row.truth) r.tick.setAttribute("x", sx(row.truth) - 3);
    });
  };
  set(spec.rows);
  return { group, set, bars: rows.map((r) => r.bar) };
}

/** A small legend: a bar swatch for the model and a tick for the truth. */
export function ep11Legend(ctx, parent, x, y, modelText = "Fitted by the model") {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x, y: y - 14, width: 40, height: 22, rx: 5, style: "fill: var(--tone-model)" }, g);
  sceneText(ctx, g, modelText, x + 54, y + 4, { cls: "scene-small" });
  ctx.el("rect", { x: x + 380, y: y - 20, width: 6, height: 34, rx: 3, style: "fill: var(--tone-paper)" }, g);
  sceneText(ctx, g, "True value built into the book", x + 400, y + 4, { cls: "scene-small" });
  return g;
}

/** Frequency with four decimals, as the course shows it. */
export function ep11F4(v) {
  return motorDec(v, 4);
}

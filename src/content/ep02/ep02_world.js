/**
 * ep02_world.js — pictures episode 2 shares: a filing cabinet for the Records
 * Room, a time axis that spans several calendar years (dates map to x by
 * day), and a "tent" showing how accident dates spread over two years.
 */

import { sceneText } from "../shared/scene_draw.js";

/**
 * A filing cabinet with three drawers, top-left at (x, y).
 *
 * @returns {Element} Its group.
 */
export function ep02Cabinet(ctx, parent, x, y, label, tone) {
  const g = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { x: 0, y: 0, width: 260, height: 360, rx: 14, style: "fill: #3A4066; stroke: rgba(251,241,220,0.45); stroke-width: 3" }, g);
  for (let i = 0; i < 3; i += 1) {
    ctx.el("rect", { x: 20, y: 20 + i * 112, width: 220, height: 96, rx: 8, style: `fill: rgba(255,244,214,0.07); stroke: var(--tone-${tone}); stroke-width: 3` }, g);
    ctx.el("rect", { x: 100, y: 56 + i * 112, width: 60, height: 14, rx: 7, style: `fill: var(--tone-${tone})` }, g);
  }
  sceneText(ctx, g, label, 130, 410, { anchor: "middle", tone, size: 34 });
  return g;
}

/** Days from 1 January of `year0` to a date (UTC, so no clock changes). */
function ep02Days(year0, y, m, d) {
  return (Date.UTC(y, m - 1, d) - Date.UTC(year0, 0, 1)) / 86400000;
}

/**
 * A horizontal axis over whole calendar years, with year labels and quarter
 * ticks. `dateX(y, m, d)` maps a date to x; `yearX(t)` maps a decimal year.
 *
 * @param {{x: number, y: number, width: number, from: number, years: number}} spec Layout.
 * @returns {{group: Element, dateX: function(number, number, number): number, yearX: function(number): number, yearWidth: number}} The axis.
 */
export function ep02YearAxis(ctx, parent, spec) {
  const group = ctx.el("g", { class: "ep02-year-axis" }, parent);
  const total = ep02Days(spec.from, spec.from + spec.years, 1, 1);
  const dateX = (y, m, d) => spec.x + (ep02Days(spec.from, y, m, d) / total) * spec.width;
  const yearWidth = spec.width / spec.years;
  const yearX = (t) => spec.x + (t - spec.from) * yearWidth;
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x + spec.width, y2: spec.y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, group);
  for (let k = 0; k <= spec.years; k += 1) {
    const x = dateX(spec.from + k, 1, 1);
    ctx.el("line", { x1: x, y1: spec.y - 14, x2: x, y2: spec.y + 14, style: "stroke: rgba(251,241,220,0.75); stroke-width: 3" }, group);
    if (k < spec.years) {
      sceneText(ctx, group, String(spec.from + k), x + yearWidth / 2, spec.y + 40, { anchor: "middle", cls: "scene-small" });
      for (const m of [4, 7, 10]) {
        const q = dateX(spec.from + k, m, 1);
        ctx.el("line", { x1: q, y1: spec.y - 6, x2: q, y2: spec.y + 6, style: "stroke: rgba(251,241,220,0.45); stroke-width: 2" }, group);
      }
    }
  }
  return { group, dateX, yearX, yearWidth };
}

/**
 * A tent over two years: accidents of one-year policies sold evenly through
 * the first year start at zero, peak where the years meet, and end at zero.
 *
 * @param {{x1: number, x2: number, base: number, height: number, tone?: string, label?: string}} spec Layout.
 * @returns {Element} Its group.
 */
export function ep02Tent(ctx, parent, spec) {
  const g = ctx.el("g", {}, parent);
  const mid = (spec.x1 + spec.x2) / 2;
  const tone = spec.tone || "claims";
  ctx.el("polygon", {
    points: `${spec.x1},${spec.base} ${mid},${spec.base - spec.height} ${spec.x2},${spec.base}`,
    style: `fill: var(--tone-${tone}); fill-opacity: 0.35; stroke: var(--tone-${tone}); stroke-width: 3`,
  }, g);
  ctx.el("line", { x1: mid, y1: spec.base - spec.height - 10, x2: mid, y2: spec.base, style: `stroke: var(--tone-${tone}); stroke-width: 3; stroke-dasharray: 8 6` }, g);
  if (spec.label) sceneText(ctx, g, spec.label, mid, spec.base - spec.height - 22, { anchor: "middle", cls: "scene-small", tone });
  return g;
}

/**
 * A block for a period of data on the axis (e.g. a year of accidents) with its midpoint marked.
 *
 * @returns {Element} Its group.
 */
export function ep02Block(ctx, parent, x1, x2, base, label, tone = "claims") {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x1, y: base - 70, width: x2 - x1, height: 70, rx: 8, style: `fill: var(--tone-${tone}); fill-opacity: 0.35; stroke: var(--tone-${tone}); stroke-width: 3` }, g);
  const mid = (x1 + x2) / 2;
  ctx.el("line", { x1: mid, y1: base - 80, x2: mid, y2: base, style: `stroke: var(--tone-${tone}); stroke-width: 3; stroke-dasharray: 8 6` }, g);
  sceneText(ctx, g, label, mid, base - 92, { anchor: "middle", cls: "scene-small", tone });
  return g;
}
